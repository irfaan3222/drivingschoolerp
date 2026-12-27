export interface Env { DB: D1Database; FILES: R2Bucket; ASSETS: Fetcher; SETUP_KEY?: string }
export type Role = "owner" | "receptionist" | "accountant";
export type User = { id: number; name: string; email: string; role: Role };

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export type Kind = "text" | "date" | "money" | "count" | "bool";

export function str(value: unknown, label: string, max = 200): string {
  const s = String(value ?? "").trim();
  if (!s) throw new HttpError(400, `${label} is required.`);
  if (s.length > max) throw new HttpError(400, `${label} is too long.`);
  return s;
}

export function parse(kind: Kind, value: unknown, label: string): string | number {
  const s = str(value, label, 500);
  if (kind === "date") {
    const d = new Date(`${s}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(d.getTime()) || !d.toISOString().startsWith(s))
      throw new HttpError(400, `${label}: enter a valid date.`);
  }
  if (kind === "money") {
    if (!/^\d{1,8}(\.\d{1,2})?$/.test(s)) throw new HttpError(400, `${label}: enter a valid amount.`);
    return Math.round(Number(s) * 100);
  }
  if (kind === "count") {
    if (!/^[1-9]\d{0,3}$/.test(s)) throw new HttpError(400, `${label}: enter a whole number above 0.`);
    return Number(s);
  }
  if (kind === "bool") return s === "true" || s === "1" || s === "yes" ? 1 : 0;
  return s;
}

export function when(value: unknown, label: string): string {
  const s = str(value, label);
  const d = new Date(s);
  if (!/(Z|[+-]\d{2}:\d{2})$/.test(s) || Number.isNaN(d.getTime())) throw new HttpError(400, `${label}: invalid date and time.`);
  return d.toISOString();
}

/** Turns database rule violations into readable errors. */
export function friendly(e: unknown): never {
  const msg = e instanceof Error ? e.message : String(e);
  const rule = msg.match(/(Instructor, vehicle or student is already booked[^.]*\.|No classes remaining[^.]*\.|Amount is more than the balance\.)/);
  if (rule) throw new HttpError(400, rule[1]);
  if (msg.includes("UNIQUE constraint")) throw new HttpError(400, "That record already exists.");
  if (msg.includes("FOREIGN KEY") || msg.includes("CHECK constraint")) throw new HttpError(400, "Invalid value or reference.");
  throw e;
}

export const today = () => new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
