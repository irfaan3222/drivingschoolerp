import { Env, HttpError, str, User } from "./util";

const enc = new TextEncoder();
const hex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const random = (n: number) => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha256 = async (s: string) => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));

async function derive(password: string, salt: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  // 100,000 is the highest iteration count the Workers runtime accepts.
  return hex(await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 100_000 }, key, 256));
}

export async function hashPassword(password: string) {
  if (password.length < 10) throw new HttpError(400, "Password must be at least 10 characters.");
  const salt = random(16);
  return `${salt}:${await derive(password, salt)}`;
}

function same(a: string, b: string) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i % b.length);
  return diff === 0;
}

const cookie = (value: string, maxAge: number) =>
  `session=${value}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`;

export async function login(env: Env, body: any): Promise<Response> {
  const email = str(body.email, "email").toLowerCase();
  const password = str(body.password, "password");
  const since = new Date(Date.now() - 15 * 60_000).toISOString();
  const failures = await env.DB.prepare("SELECT COUNT(*) n FROM login_failures WHERE email=? AND at>?")
    .bind(email, since).first<{ n: number }>();
  if (failures!.n >= 8) throw new HttpError(429, "Too many attempts. Try again in 15 minutes.");
  const user = await env.DB.prepare("SELECT id, password FROM users WHERE email=? AND is_active=1")
    .bind(email).first<{ id: number; password: string }>();
  const [salt, stored] = (user?.password ?? "none:none").split(":");
  if (!same(await derive(password, salt), stored) || !user) {
    await env.DB.prepare("INSERT INTO login_failures VALUES (?,?)").bind(email, new Date().toISOString()).run();
    throw new HttpError(401, "Wrong email or password.");
  }
  const token = random(32);
  const age = 12 * 3600;
  await env.DB.prepare("INSERT INTO auth_sessions VALUES (?,?,?)")
    .bind(await sha256(token), user.id, new Date(Date.now() + age * 1000).toISOString()).run();
  return Response.json({ ok: true }, { headers: { "Set-Cookie": cookie(token, age) } });
}

const token = (req: Request) => req.headers.get("Cookie")?.match(/(?:^|;\s*)session=([a-f0-9]{64})/)?.[1];

export async function currentUser(env: Env, req: Request): Promise<User> {
  const t = token(req);
  const user = t && await env.DB.prepare(
    `SELECT u.id, u.name, u.email, u.role FROM auth_sessions s JOIN users u ON u.id=s.user_id
     WHERE s.token_hash=? AND s.expires_at>? AND u.is_active=1`)
    .bind(await sha256(t), new Date().toISOString()).first<User>();
  if (!user) throw new HttpError(401, "Please sign in.");
  return user;
}

export async function logout(env: Env, req: Request) {
  const t = token(req);
  if (t) await env.DB.prepare("DELETE FROM auth_sessions WHERE token_hash=?").bind(await sha256(t)).run();
  return Response.json({ ok: true }, { headers: { "Set-Cookie": cookie("", 0) } });
}

/** First run only. SETUP_KEY stops a stranger from claiming a freshly deployed site. */
export async function setup(env: Env, body: any) {
  if (!env.SETUP_KEY || !same(String(body.setup_key ?? ""), env.SETUP_KEY)) throw new HttpError(403, "Wrong setup key.");
  const school = str(body.school_name, "school name");
  const hash = await hashPassword(str(body.password, "password"));
  // The WHERE NOT EXISTS makes "only the first owner" atomic.
  const made = await env.DB.prepare(
    "INSERT INTO users (email,name,role,password) SELECT ?,?,'owner',? WHERE NOT EXISTS (SELECT 1 FROM users)")
    .bind(str(body.email, "email").toLowerCase(), str(body.name, "name"), hash).run();
  if (!made.meta.changes) throw new HttpError(409, "Setup is already done. Please sign in.");
  await env.DB.prepare("INSERT OR REPLACE INTO settings VALUES ('school_name',?)").bind(school).run();
  return Response.json({ ok: true }, { status: 201 });
}
