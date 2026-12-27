// Turns a backup JSON into SQL for an EMPTY, freshly migrated database:
//   node scripts/restore.mjs 2027-01-01.json > restore.sql
//   npx wrangler d1 execute driving-erp --remote --file restore.sql
import { readFileSync } from "node:fs";

const data = JSON.parse(readFileSync(process.argv[2], "utf8"));
const quote = (v) => (v === null ? "NULL" : typeof v === "number" ? String(v) : `'${String(v).replaceAll("'", "''")}'`);
// Parents before children, so foreign keys hold.
const order = ["users", "settings", "students", "courses", "instructors", "vehicles", "enrollments",
  "invoices", "payments", "class_sessions", "reminders", "documents"];
for (const table of order)
  for (const row of data[table] ?? [])
    console.log(`INSERT INTO ${table} (${Object.keys(row).map((k) => `"${k}"`).join(",")}) VALUES (${Object.values(row).map(quote).join(",")});`);
