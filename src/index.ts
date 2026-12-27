import { currentUser, hashPassword, login, logout, setup } from "./auth";
import { backup, generateReminders } from "./jobs";
import { Env, friendly, HttpError, Kind, parse, Role, str, today, User, when } from "./util";

const OFFICE: Role[] = ["owner", "receptionist"];
const ALL: Role[] = ["owner", "receptionist", "accountant"];

type Resource = { fields: Record<string, Kind>; required: string[]; read: Role[]; write: Role[] };
const RESOURCES: Record<string, Resource> = {
  students: {
    read: ALL, write: OFFICE, required: ["name", "phone"],
    fields: { name: "text", phone: "text", email: "text", date_of_birth: "date", address: "text", status: "text",
      llr_number: "text", llr_expiry: "date", dl_number: "text", dl_expiry: "date" },
  },
  courses: {
    read: ALL, write: ["owner"], required: ["name", "category", "price", "class_count"],
    fields: { name: "text", category: "text", price: "money", class_count: "count" },
  },
  instructors: {
    read: OFFICE, write: ["owner"], required: ["name", "phone", "licence_number", "licence_expiry"],
    fields: { name: "text", phone: "text", licence_number: "text", licence_expiry: "date", is_active: "bool" },
  },
  vehicles: {
    read: OFFICE, write: ["owner"], required: ["registration_number", "vehicle_type"],
    fields: { registration_number: "text", vehicle_type: "text", make_model: "text", insurance_expiry: "date",
      fitness_expiry: "date", puc_expiry: "date", permit_expiry: "date", is_active: "bool" },
  },
};

const INVOICES = `SELECT i.id, printf('INV-%05d', i.id) number, s.name student_name, i.total/100.0 total, i.due_date,
  (SELECT COALESCE(SUM(amount),0) FROM payments WHERE invoice_id=i.id)/100.0 paid,
  (i.total - (SELECT COALESCE(SUM(amount),0) FROM payments WHERE invoice_id=i.id))/100.0 balance
  FROM invoices i JOIN students s ON s.id=i.student_id ORDER BY i.id DESC`;

const allow = (user: User, roles: Role[]) => {
  if (!roles.includes(user.role)) throw new HttpError(403, "You do not have permission for this.");
};
const rows = async (env: Env, sql: string, ...args: unknown[]) =>
  (await env.DB.prepare(sql).bind(...args).all()).results;
const json = Response.json;

async function saveResource(env: Env, table: string, body: any, id?: number) {
  const res = RESOURCES[table];
  const data: Record<string, string | number | null> = {};
  for (const [name, kind] of Object.entries(res.fields)) {
    if (!(name in body)) continue;
    const empty = String(body[name] ?? "").trim() === "";
    if (empty && (res.required.includes(name) || name === "status" || name === "is_active"))
      throw new HttpError(400, `${name.replace(/_/g, " ")} is required.`);
    data[name] = empty ? null : parse(kind, body[name], name.replace(/_/g, " "));
  }
  if (typeof data.registration_number === "string")
    data.registration_number = data.registration_number.toUpperCase().replace(/\s/g, "");
  if (!id) for (const name of res.required) if (data[name] == null) throw new HttpError(400, `${name.replace(/_/g, " ")} is required.`);
  const cols = Object.keys(data); // only whitelisted names reach the SQL text
  if (!cols.length) throw new HttpError(400, "Nothing to save.");
  const sql = id
    ? `UPDATE ${table} SET ${cols.map((c) => `${c}=?`).join(",")} WHERE id=?`
    : `INSERT INTO ${table} (${cols.join(",")}) VALUES (${cols.map(() => "?").join(",")})`;
  const out = await env.DB.prepare(sql).bind(...Object.values(data), ...(id ? [id] : [])).run().catch(friendly);
  if (id && !out.meta.changes) throw new HttpError(404, "Not found.");
  return json({ id: id ?? out.meta.last_row_id }, { status: id ? 200 : 201 });
}

async function enroll(env: Env, body: any) {
  const due = parse("date", body.due_date, "due date");
  const student = parse("count", body.student, "student");
  const course = parse("count", body.course, "course");
  const found = await env.DB.prepare("SELECT 1 FROM students s, courses c WHERE s.id=? AND c.id=?").bind(student, course).first();
  if (!found) throw new HttpError(400, "Student or course not found.");
  // A D1 batch is one transaction: enrolment and invoice are saved together or not at all.
  await env.DB.batch([
    env.DB.prepare("INSERT INTO enrollments (student_id,course_id,price,class_count) SELECT ?,id,price,class_count FROM courses WHERE id=?").bind(student, course),
    env.DB.prepare("INSERT INTO invoices (student_id,enrollment_id,total,due_date) SELECT student_id,id,price,? FROM enrollments WHERE id=last_insert_rowid()").bind(due),
    env.DB.prepare("UPDATE students SET status='active' WHERE id=? AND status='new'").bind(student),
  ]).catch(friendly);
  return json({ ok: true }, { status: 201 });
}

async function book(env: Env, body: any, id?: number) {
  const start = when(body.start, "start"), end = when(body.end, "end");
  if (end <= start) throw new HttpError(400, "End must be after start.");
  const instructor = parse("count", body.instructor, "instructor");
  const vehicle = parse("count", body.vehicle, "vehicle");
  const ok = await env.DB.prepare("SELECT 1 FROM instructors i, vehicles v WHERE i.id=? AND v.id=? AND i.is_active=1 AND v.is_active=1")
    .bind(instructor, vehicle).first();
  if (!ok) throw new HttpError(400, "Instructor or vehicle not found or inactive.");
  const statement = id
    ? env.DB.prepare(`UPDATE class_sessions SET instructor_id=?, vehicle_id=?, start=?, "end"=? WHERE id=? AND status='scheduled'`)
        .bind(instructor, vehicle, start, end, id)
    : env.DB.prepare(`INSERT INTO class_sessions (enrollment_id,student_id,instructor_id,vehicle_id,start,"end")
        SELECT id,student_id,?,?,?,? FROM enrollments WHERE id=?`)
        .bind(instructor, vehicle, start, end, parse("count", body.enrollment, "student / course"));
  const out = await statement.run().catch(friendly);
  if (!out.meta.changes) throw new HttpError(400, id ? "Only upcoming classes can be rescheduled." : "Enrolment not found.");
  return json({ ok: true }, { status: id ? 200 : 201 });
}

async function pay(env: Env, body: any) {
  const invoice = parse("count", body.invoice, "invoice") as number;
  const amount = parse("money", body.amount, "amount") as number;
  const method = str(body.method, "method");
  const key = str(body.idempotency_key, "idempotency key", 80);
  const existing = () => env.DB.prepare("SELECT invoice_id, amount FROM payments WHERE idempotency_key=?")
    .bind(key).first<{ invoice_id: number; amount: number }>();
  const replay = (p: { invoice_id: number; amount: number }) => {
    if (p.invoice_id !== invoice || p.amount !== amount) throw new HttpError(400, "This payment key was already used.");
    return json({ ok: true });
  };
  const before = await existing();
  if (before) return replay(before);
  try {
    await env.DB.prepare("INSERT INTO payments (invoice_id,amount,method,reference,idempotency_key) VALUES (?,?,?,?,?)")
      .bind(invoice, amount, method, String(body.reference ?? "").slice(0, 80), key).run();
  } catch (e) {
    const raced = await existing(); // a parallel retry may have won
    if (raced) return replay(raced);
    friendly(e);
  }
  return json({ ok: true }, { status: 201 });
}

const FILE_TYPES: [string, number[]][] = [
  ["application/pdf", [0x25, 0x50, 0x44, 0x46]], ["image/jpeg", [0xff, 0xd8, 0xff]], ["image/png", [0x89, 0x50, 0x4e, 0x47]],
];

async function upload(env: Env, req: Request) {
  if (Number(req.headers.get("Content-Length") ?? 0) > 5_500_000) throw new HttpError(413, "File must be under 5 MB.");
  const form = await req.formData();
  const file = form.get("file") as unknown as File | null;
  const student = parse("count", form.get("student"), "student");
  const kind = str(form.get("kind"), "document type", 40);
  if (!file || typeof file === "string" || !file.size) throw new HttpError(400, "Choose a file.");
  if (file.size > 5_000_000) throw new HttpError(413, "File must be under 5 MB.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = FILE_TYPES.find(([, sig]) => sig.every((b, i) => bytes[i] === b))?.[0];
  if (!type) throw new HttpError(400, "Only PDF, JPG and PNG files are allowed.");
  if (!await env.DB.prepare("SELECT 1 FROM students WHERE id=?").bind(student).first()) throw new HttpError(400, "Student not found.");
  const key = `documents/${student}/${crypto.randomUUID()}`;
  await env.FILES.put(key, bytes);
  await env.DB.prepare("INSERT INTO documents (student_id,kind,filename,content_type,r2_key) VALUES (?,?,?,?,?)")
    .bind(student, kind, file.name.slice(-100), type, key).run();
  return json({ ok: true }, { status: 201 });
}

async function download(env: Env, id: number) {
  const doc = await env.DB.prepare("SELECT filename, content_type, r2_key FROM documents WHERE id=?")
    .bind(id).first<{ filename: string; content_type: string; r2_key: string }>();
  const object = doc && await env.FILES.get(doc.r2_key);
  if (!doc || !object) throw new HttpError(404, "Not found.");
  return new Response(object.body, { headers: {
    "Content-Type": doc.content_type, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store",
    "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(doc.filename)}`,
  } });
}

async function dashboard(env: Env) {
  const now = today();
  const month = now.slice(0, 7);
  const ist = (c: string) => `datetime(${c}, '+330 minutes')`;
  const expiring = ["insurance", "fitness", "puc", "permit"]
    .map((k) => `(SELECT COUNT(*) FROM vehicles WHERE is_active=1 AND ${k}_expiry BETWEEN ?1 AND date(?1,'+30 days'))`).join("+");
  return json(await env.DB.prepare(`SELECT
    (SELECT COUNT(*) FROM students) total_students,
    (SELECT COUNT(*) FROM students WHERE status IN ('active','training')) active_students,
    (SELECT COUNT(*) FROM students WHERE substr(${ist("created_at")},1,7)=?2) new_this_month,
    (SELECT COUNT(*) FROM instructors WHERE is_active=1) instructors,
    (SELECT COUNT(*) FROM vehicles WHERE is_active=1) vehicles,
    (SELECT COUNT(*) FROM class_sessions WHERE status<>'cancelled' AND date(${ist("start")})=?1) classes_today,
    (SELECT COALESCE(SUM(amount),0)/100.0 FROM payments WHERE substr(${ist("created_at")},1,7)=?2) collected_this_month,
    ((SELECT COALESCE(SUM(total),0) FROM invoices)-(SELECT COALESCE(SUM(amount),0) FROM payments))/100.0 outstanding,
    ${expiring} vehicle_docs_expiring_30d,
    (SELECT COUNT(*) FROM students WHERE llr_expiry BETWEEN ?1 AND date(?1,'+30 days')) llr_expiring_30d
  `).bind(now, month).first());
}

async function route(req: Request, env: Env): Promise<Response> {
  const url = new URL(req.url);
  if (url.pathname === "/" && req.method === "GET") {
    return env.ASSETS.fetch(new URL("/home.html", req.url));
  }
  const path = url.pathname.replace(/^\/api\//, "").replace(/\/$/, "");
  const method = req.method;
  if (method !== "GET") {
    const origin = req.headers.get("Origin");
    if (origin && new URL(origin).host !== url.host) throw new HttpError(403, "Cross-site request blocked.");
  }
  const isUpload = path === "documents" && method === "POST";
  const body: any = method === "GET" || isUpload ? {} : await req.json().catch(() => ({}));

  if (path === "auth/setup" && method === "POST") return setup(env, body);
  if (path === "auth/login" && method === "POST") return login(env, body);
  if (path === "auth/logout" && method === "POST") return logout(env, req);
  if (path === "auth/status") {
    const n = await env.DB.prepare("SELECT COUNT(*) n FROM users").first<{ n: number }>();
    return json({ needs_setup: !n!.n });
  }

  const user = await currentUser(env, req);
  const [name, idText, action] = path.split("/");
  const id = idText && /^\d+$/.test(idText) ? Number(idText) : undefined;

  if (path === "auth/me") {
    const school = await env.DB.prepare("SELECT value FROM settings WHERE key='school_name'").first<{ value: string }>();
    return json({ ...user, school: school?.value });
  }
  if (RESOURCES[name] && !action) {
    const res = RESOURCES[name];
    if (method === "GET" && !idText) {
      allow(user, res.read);
      const extra = name === "students" ? ", printf('STU-%05d', id) code" : name === "courses" ? ", price/100.0 price" : "";
      return json(await rows(env, `SELECT *${extra} FROM ${name} ORDER BY id DESC`));
    }
    allow(user, res.write);
    if (method === "POST" && !idText) return saveResource(env, name, body);
    if (method === "PATCH" && id) return saveResource(env, name, body, id);
  }
  if (path === "dashboard" && method === "GET") { allow(user, ALL); return dashboard(env); }
  if (path === "enrollments") {
    if (method === "GET") {
      allow(user, OFFICE);
      return json(await rows(env, `SELECT e.id, s.name student_name, c.name course_name, e.price/100.0 price, e.class_count,
        (SELECT COUNT(*) FROM class_sessions WHERE enrollment_id=e.id AND status='completed') completed
        FROM enrollments e JOIN students s ON s.id=e.student_id JOIN courses c ON c.id=e.course_id ORDER BY e.id DESC`));
    }
    if (method === "POST") { allow(user, OFFICE); return enroll(env, body); }
  }
  if (name === "sessions") {
    allow(user, OFFICE);
    if (method === "GET" && !idText) {
      return json(await rows(env, `SELECT c.id, c.start, c."end", c.status, c.instructor_id instructor, c.vehicle_id vehicle,
        s.name student_name, i.name instructor_name, v.registration_number vehicle_number
        FROM class_sessions c JOIN students s ON s.id=c.student_id JOIN instructors i ON i.id=c.instructor_id
        JOIN vehicles v ON v.id=c.vehicle_id ORDER BY c.start DESC`));
    }
    if (method === "POST" && !idText) return book(env, body);
    if (method === "PATCH" && id && !action) return book(env, body, id);
    if (method === "POST" && id && action === "status") {
      const status = str(body.status, "status");
      if (!["completed", "no_show", "cancelled"].includes(status)) throw new HttpError(400, "Unknown status.");
      const guard = status === "cancelled" ? "" : " AND start <= ?3";
      const args = status === "cancelled" ? [status, id] : [status, id, new Date().toISOString()];
      const out = await env.DB.prepare(`UPDATE class_sessions SET status=?1 WHERE id=?2 AND status='scheduled'${guard}`).bind(...args).run();
      if (!out.meta.changes) throw new HttpError(400, "This class cannot be changed, or it has not started yet.");
      return json({ ok: true });
    }
  }
  if (path === "invoices" && method === "GET") { allow(user, ALL); return json(await rows(env, INVOICES)); }
  if (path === "payments" && method === "POST") { allow(user, ALL); return pay(env, body); }
  if (name === "reminders") {
    allow(user, OFFICE);
    if (method === "GET" && !idText) return json(await rows(env, "SELECT * FROM reminders WHERE status='pending' ORDER BY id DESC"));
    if (method === "POST" && path === "reminders/generate") return json({ created: await generateReminders(env) });
    if (method === "POST" && id && action === "done") {
      await env.DB.prepare("UPDATE reminders SET status='done' WHERE id=?").bind(id).run();
      return json({ ok: true });
    }
  }
  if (name === "documents") {
    allow(user, OFFICE);
    if (isUpload) return upload(env, req);
    if (method === "GET" && id) return download(env, id);
    if (method === "GET" && !idText) return json(await rows(env,
      "SELECT d.id, d.kind, d.filename, s.name student_name FROM documents d JOIN students s ON s.id=d.student_id ORDER BY d.id DESC"));
  }
  if (name === "users") {
    allow(user, ["owner"]);
    if (method === "GET") return json(await rows(env, "SELECT id, name, email, role, is_active FROM users ORDER BY name"));
    if (method === "POST" && !idText) {
      const role = str(body.role, "role");
      if (role !== "receptionist" && role !== "accountant") throw new HttpError(400, "Choose receptionist or accountant.");
      await env.DB.prepare("INSERT INTO users (email,name,role,password) VALUES (?,?,?,?)")
        .bind(str(body.email, "email").toLowerCase(), str(body.name, "name"), role, await hashPassword(str(body.password, "password")))
        .run().catch(friendly);
      return json({ ok: true }, { status: 201 });
    }
    if (method === "PATCH" && id) {
      if (id === user.id) throw new HttpError(400, "You cannot disable your own account.");
      await env.DB.batch([
        env.DB.prepare("UPDATE users SET is_active=? WHERE id=? AND role<>'owner'").bind(parse("bool", body.is_active, "active"), id),
        env.DB.prepare("DELETE FROM auth_sessions WHERE user_id=?").bind(id),
      ]);
      return json({ ok: true });
    }
  }
  throw new HttpError(404, "Not found.");
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    try {
      const res = await route(req, env);
      if (!res.headers.has("Cache-Control")) res.headers.set("Cache-Control", "no-store");
      return res;
    } catch (e) {
      if (e instanceof HttpError) return json({ detail: e.message }, { status: e.status });
      console.error(e);
      return json({ detail: "Something went wrong." }, { status: 500 });
    }
  },
  // 02:30 UTC = 08:00 IST
  async scheduled(_event: ScheduledController, env: Env): Promise<void> {
    await generateReminders(env);
    await backup(env);
  },
} satisfies ExportedHandler<Env>;
