-- Money is stored in paise (integers). Timestamps are UTC ISO strings. IST = UTC+330 minutes.
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('owner','receptionist','accountant')),
  password TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE auth_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  expires_at TEXT NOT NULL
);
CREATE TABLE login_failures (email TEXT NOT NULL, at TEXT NOT NULL);
CREATE INDEX idx_login_failures ON login_failures(email, at);
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);

CREATE TABLE students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT, date_of_birth TEXT, address TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','active','training','completed','cancelled','on_hold')),
  llr_number TEXT, llr_expiry TEXT, dl_number TEXT, dl_expiry TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE courses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL, category TEXT NOT NULL,
  price INTEGER NOT NULL CHECK (price >= 0),
  class_count INTEGER NOT NULL CHECK (class_count > 0)
);
CREATE TABLE instructors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL, phone TEXT NOT NULL, licence_number TEXT NOT NULL, licence_expiry TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE vehicles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  registration_number TEXT NOT NULL UNIQUE, vehicle_type TEXT NOT NULL, make_model TEXT,
  insurance_expiry TEXT, fitness_expiry TEXT, puc_expiry TEXT, permit_expiry TEXT,
  is_active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE enrollments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL REFERENCES students(id),
  course_id INTEGER NOT NULL REFERENCES courses(id),
  price INTEGER NOT NULL, class_count INTEGER NOT NULL
);
CREATE TABLE invoices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL REFERENCES students(id),
  enrollment_id INTEGER NOT NULL UNIQUE REFERENCES enrollments(id),
  total INTEGER NOT NULL, due_date TEXT NOT NULL
);
CREATE TABLE payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  invoice_id INTEGER NOT NULL REFERENCES invoices(id),
  amount INTEGER NOT NULL CHECK (amount > 0),
  method TEXT NOT NULL CHECK (method IN ('cash','upi','bank','card')),
  reference TEXT, idempotency_key TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE class_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  enrollment_id INTEGER NOT NULL REFERENCES enrollments(id),
  student_id INTEGER NOT NULL REFERENCES students(id),
  instructor_id INTEGER NOT NULL REFERENCES instructors(id),
  vehicle_id INTEGER NOT NULL REFERENCES vehicles(id),
  start TEXT NOT NULL, "end" TEXT NOT NULL CHECK ("end" > start),
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','completed','cancelled','no_show'))
);
CREATE INDEX idx_sessions_start ON class_sessions(start);
CREATE TABLE reminders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  subject TEXT NOT NULL, message TEXT NOT NULL, phone TEXT,
  status TEXT NOT NULL DEFAULT 'pending', dedup_key TEXT NOT NULL UNIQUE
);
CREATE TABLE documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL REFERENCES students(id),
  kind TEXT NOT NULL, filename TEXT NOT NULL, content_type TEXT NOT NULL, r2_key TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- Booking and payment rules live in the database so two simultaneous requests cannot break them.
CREATE TRIGGER session_overlap_insert BEFORE INSERT ON class_sessions
WHEN NEW.status IN ('scheduled','completed') AND EXISTS (
  SELECT 1 FROM class_sessions c WHERE c.status IN ('scheduled','completed')
    AND c.start < NEW."end" AND c."end" > NEW.start
    AND (c.instructor_id = NEW.instructor_id OR c.vehicle_id = NEW.vehicle_id OR c.student_id = NEW.student_id))
BEGIN SELECT RAISE(ABORT, 'Instructor, vehicle or student is already booked in that time slot.'); END;

CREATE TRIGGER session_overlap_update BEFORE UPDATE ON class_sessions
WHEN NEW.status IN ('scheduled','completed') AND EXISTS (
  SELECT 1 FROM class_sessions c WHERE c.id <> NEW.id AND c.status IN ('scheduled','completed')
    AND c.start < NEW."end" AND c."end" > NEW.start
    AND (c.instructor_id = NEW.instructor_id OR c.vehicle_id = NEW.vehicle_id OR c.student_id = NEW.student_id))
BEGIN SELECT RAISE(ABORT, 'Instructor, vehicle or student is already booked in that time slot.'); END;

CREATE TRIGGER session_class_limit BEFORE INSERT ON class_sessions
WHEN NEW.status <> 'cancelled' AND (
  SELECT COUNT(*) FROM class_sessions WHERE enrollment_id = NEW.enrollment_id AND status <> 'cancelled'
) >= (SELECT class_count FROM enrollments WHERE id = NEW.enrollment_id)
BEGIN SELECT RAISE(ABORT, 'No classes remaining on this enrolment.'); END;

CREATE TRIGGER payment_not_over_balance BEFORE INSERT ON payments
WHEN NEW.amount + (SELECT COALESCE(SUM(amount),0) FROM payments WHERE invoice_id = NEW.invoice_id)
     > (SELECT total FROM invoices WHERE id = NEW.invoice_id)
BEGIN SELECT RAISE(ABORT, 'Amount is more than the balance.'); END;
