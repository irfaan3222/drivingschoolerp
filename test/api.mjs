// End-to-end API test against a fresh local database: npm test (with `npm run dev` running).
import assert from "node:assert/strict";

const BASE = process.env.BASE ?? "http://localhost:8787";
let cookie = "";

async function call(path, body, method, headers = {}) {
  const isForm = body instanceof FormData;
  const res = await fetch(`${BASE}/api/${path}`, {
    method: method ?? (body ? "POST" : "GET"),
    headers: { Cookie: cookie, ...(body && !isForm ? { "Content-Type": "application/json" } : {}), ...headers },
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  });
  const set = res.headers.get("set-cookie");
  if (set) cookie = set.split(";")[0];
  const data = res.headers.get("content-type")?.includes("json") ? await res.json() : await res.text();
  return { status: res.status, data };
}
async function expect(status, label, ...args) {
  const r = await call(...args);
  assert.equal(r.status, status, `${label}: ${r.status} ${JSON.stringify(r.data)}`);
  console.log("ok", label);
  return r.data;
}

const owner = { email: "owner@example.com", password: "Str0ng-Passw0rd!" };
const setup = { ...owner, name: "Owner", school_name: "Test School", setup_key: "local-setup-key" };
const day = (n) => new Date(Date.now() + n * 86400000 + 19800000).toISOString().slice(0, 10);
const at = (h) => new Date(Date.now() + h * 3600000).toISOString();

await expect(401, "anonymous is blocked", "students/");
await expect(403, "wrong setup key", "auth/setup/", { ...setup, setup_key: "nope" });
await expect(201, "first-time setup", "auth/setup/", setup);
await expect(409, "setup works only once", "auth/setup/", { ...setup, email: "x@example.com" });
await expect(401, "wrong password", "auth/login/", { ...owner, password: "wrong-password" });
await expect(200, "login", "auth/login/", owner);
await expect(403, "cross-site write blocked", "students/", { name: "x", phone: "1" }, "POST", { Origin: "https://evil.example" });

await expect(201, "student", "students/", { name: "Anu", phone: "9876543210", llr_expiry: day(7) });
await expect(201, "second student", "students/", { name: "Binu", phone: "9876543211" });
await expect(400, "bad date rejected", "students/", { name: "C", phone: "1", dl_expiry: "2027-02-30" });
await expect(200, "edit student", "students/1/", { name: "Anu K", email: "" }, "PATCH");
await expect(201, "course", "courses/", { name: "LMV", category: "LMV", price: "6000", class_count: "2" });
await expect(201, "instructor", "instructors/", { name: "Ravi", phone: "9000000000", licence_number: "L1", licence_expiry: day(400) });
await expect(201, "vehicle", "vehicles/", { registration_number: "kl 10 ab 1234", vehicle_type: "Car", insurance_expiry: day(15) });
await expect(400, "duplicate vehicle", "vehicles/", { registration_number: "KL10AB1234", vehicle_type: "Car" });
await expect(201, "enrol", "enrollments/", { student: 1, course: 1, due_date: day(2) });
await expect(201, "enrol second", "enrollments/", { student: 2, course: 1, due_date: day(30) });

const slot = { instructor: 1, vehicle: 1, start: at(24), end: at(25) };
await expect(201, "book", "sessions/", { ...slot, enrollment: 1 });
await expect(400, "double booking", "sessions/", { ...slot, enrollment: 2 });
const race = await Promise.all([1, 2].map((e) => call("sessions/", { instructor: 1, vehicle: 1, start: at(48), end: at(49), enrollment: e })));
assert.deepEqual(race.map((r) => r.status).sort(), [201, 400]);
console.log("ok simultaneous bookings: only one wins");
await call("sessions/", { ...slot, start: at(72), end: at(73), enrollment: 1 });
await expect(400, "class limit", "sessions/", { ...slot, start: at(96), end: at(97), enrollment: 1 });
await expect(400, "cannot complete a future class", "sessions/1/status/", { status: "completed" });
await expect(200, "reschedule", "sessions/1/", { ...slot, start: at(120), end: at(121) }, "PATCH");

const payment = { invoice: 1, amount: "2500", method: "upi", idempotency_key: "k1" };
await expect(201, "part payment", "payments/", payment);
await expect(200, "retry is not recorded twice", "payments/", payment);
await expect(400, "overpayment", "payments/", { ...payment, amount: "3500.01", idempotency_key: "k2" });
const [, first] = await expect(200, "invoices", "invoices/");
assert.equal(first.balance, 3500);

assert.equal((await expect(200, "reminders", "reminders/generate/", {})).created, 3);
assert.equal((await expect(200, "reminders rerun", "reminders/generate/", {})).created, 0);
const dash = await expect(200, "dashboard", "dashboard/");
assert.equal(dash.collected_this_month, 2500);
assert.equal(dash.outstanding, 9500);

const file = (bytes, name) => {
  const f = new FormData();
  f.set("student", "1"); f.set("kind", "Photo"); f.set("file", new Blob([bytes]), name);
  return f;
};
await expect(400, "disguised file rejected", "documents/", file("<script>", "a.pdf"));
await expect(201, "upload to R2", "documents/", file("%PDF-1.4 test", "proof.pdf"));
assert.equal(await expect(200, "download from R2", "documents/1/"), "%PDF-1.4 test");

const cron = await fetch(`${BASE}/cdn-cgi/handler/scheduled?cron=30+2+*+*+*`);
assert.equal(cron.status, 200);
assert.match(await cron.text(), /^ok$/i);
console.log("ok nightly job");

await expect(201, "add accountant", "users/", { name: "Acc", email: "acc@example.com", role: "accountant", password: "An0ther-Passw0rd" });
await expect(200, "logout", "auth/logout/", {});
await expect(401, "logged out", "students/");
await expect(200, "accountant login", "auth/login/", { email: "acc@example.com", password: "An0ther-Passw0rd" });
await expect(200, "accountant sees invoices", "invoices/");
await expect(403, "accountant cannot add students", "students/", { name: "x", phone: "1" });
await expect(403, "accountant cannot open documents", "documents/1/");
await expect(403, "accountant cannot manage staff", "users/");
console.log("ALL PASSED");
