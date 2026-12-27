import { Env, today } from "./util";

/** Set-based SQL keeps the query count small; dedup_key makes reruns harmless. */
export async function generateReminders(env: Env): Promise<number> {
  const now = today();
  const statements: D1PreparedStatement[] = [];
  const add = (kind: string, offsets: number[], source: string, date: string, subject: string, message: string, phone: string) => {
    // Smallest milestone already reached, so a missed run is caught up.
    const days = `CAST(julianday(${date}) - julianday(?1) AS INTEGER)`;
    const milestone = `CASE ${[...offsets].sort((a, b) => a - b).map((o) => `WHEN ${days} <= ${o} THEN ${o}`).join(" ")} END`;
    statements.push(env.DB.prepare(
      `INSERT OR IGNORE INTO reminders (subject, message, phone, dedup_key)
       SELECT ${subject}, ${message}, ${phone}, '${kind}:' || x.id || ':' || ${date} || ':' || ${milestone}
       FROM ${source} AND ${date} IS NOT NULL AND ${days} BETWEEN 0 AND ${Math.max(...offsets)}`).bind(now));
  };
  const on = (d: string) => `strftime('%d-%m-%Y', ${d})`;
  const school = "(SELECT value FROM settings WHERE key='school_name')";

  for (const [kind, label, offsets] of [["llr", "learner''s licence", [30, 15, 7]], ["dl", "driving licence", [90, 60, 30, 15]]] as const) {
    const d = `x.${kind}_expiry`;
    add(kind, [...offsets], "students x WHERE x.status <> 'cancelled'", d, `x.name || ': ${label} expiring'`,
      `'Hello ' || x.name || ', your ${label} expires on ' || ${on(d)} || '. - ' || ${school}`, "x.phone");
  }
  for (const [kind, offsets] of [["insurance", [30, 15, 7]], ["fitness", [30, 15, 7]], ["puc", [15, 7]], ["permit", [30, 15, 7]]] as const) {
    const d = `x.${kind}_expiry`;
    add(kind, [...offsets], "vehicles x WHERE x.is_active = 1", d, `x.registration_number || ': ${kind} expiring'`,
      `'${kind.toUpperCase()} of ' || x.registration_number || ' expires on ' || ${on(d)}`, "NULL");
  }
  add("instructor", [30, 15, 7], "instructors x WHERE x.is_active = 1", "x.licence_expiry",
    "x.name || ': instructor licence expiring'", `x.name || '''s licence expires on ' || ${on("x.licence_expiry")}`, "x.phone");
  const balance = "(x.total - (SELECT COALESCE(SUM(amount),0) FROM payments WHERE invoice_id = x.id))";
  add("payment", [3, 0],
    `(SELECT i.*, s.name, s.phone FROM invoices i JOIN students s ON s.id = i.student_id) x WHERE ${balance} > 0`,
    "x.due_date", "x.name || ': fee due'",
    `'Hello ' || x.name || ', Rs. ' || printf('%.2f', ${balance} / 100.0) || ' is due on ' || ${on("x.due_date")} || '. - ' || ${school}`,
    "x.phone");

  const results = await env.DB.batch(statements);
  return results.reduce((n, r) => n + r.meta.changes, 0);
}

export const BACKUP_TABLES = ["users", "settings", "students", "courses", "instructors", "vehicles",
  "enrollments", "invoices", "payments", "class_sessions", "reminders", "documents"];

export async function backup(env: Env) {
  const results = await env.DB.batch(BACKUP_TABLES.map((t) => env.DB.prepare(`SELECT * FROM ${t}`)));
  const data = Object.fromEntries(BACKUP_TABLES.map((t, i) => [t, results[i].results]));
  await env.FILES.put(`backups/${today()}.json`, JSON.stringify(data));
  await env.DB.batch([
    env.DB.prepare("DELETE FROM auth_sessions WHERE expires_at < ?").bind(new Date().toISOString()),
    env.DB.prepare("DELETE FROM login_failures WHERE at < ?").bind(new Date(Date.now() - 86_400_000).toISOString()),
  ]);
}
