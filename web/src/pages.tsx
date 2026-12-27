import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useRef, useState } from "react";
import { api, Row } from "./api";
import { Column, Field, Form, Table, useRows } from "./ui";

const inr = (v: string | number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(Number(v));
const day = (v?: string) => (v ? new Date(v).toLocaleDateString("en-GB") : "—");
const when = (v: string) => new Date(v).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
const local = (iso: string) => new Date(new Date(iso).getTime() - new Date(iso).getTimezoneOffset() * 60000).toISOString().slice(0, 16);
const col = (label: string, key: string): Column => ({ label, value: (r) => r[key] || "—" });
const date = (label: string, key: string): Column => ({ label, value: (r) => day(r[key]) });

export function SignIn() {
  const status = useQuery({ queryKey: ["status"], queryFn: () => api("auth/status/") });
  const [error, setError] = useState("");
  const first = status.data?.needs_setup;
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    try {
      if (first) await api("auth/setup/", d);
      await api("auth/login/", d);
      location.assign("/dashboard");
    } catch (err) { setError((err as Error).message); }
  };
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-3 !p-6">
        <div className="flex flex-col items-center gap-2 pb-1 text-center">
          <img src="/logo.png" alt="Goodluck Driving School" className="h-20 w-20 rounded-xl object-contain" />
          <p className="text-base font-bold tracking-wide text-slate-900">Goodluck Driving School</p>
        </div>
        <h1 className="text-center text-lg font-semibold text-slate-700">{first ? "First-time setup" : "Sign in"}</h1>
        {first && <><input className="input" name="setup_key" type="password" placeholder="Setup key" required />
          <input className="input" name="school_name" placeholder="School name" required />
          <input className="input" name="name" placeholder="Your name" required /></>}
        <input className="input" name="email" type="email" placeholder="Email" required />
        <input className="input" name="password" type="password" placeholder={first ? "Password (10+ characters)" : "Password"} required />
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button className="btn w-full" disabled={!status.data}>{first ? "Create owner account" : "Sign in"}</button>
      </form>
    </div>
  );
}

export function Dashboard() {
  const q = useQuery({ queryKey: ["dashboard"], queryFn: () => api("dashboard/") });
  if (q.error) return <p className="text-sm text-slate-600">{q.error.message}</p>;
  const cards: [string, string, boolean?][] = [
    ["Total students", "total_students"], ["Active students", "active_students"], ["New this month", "new_this_month"],
    ["Classes today", "classes_today"], ["Instructors", "instructors"], ["Vehicles", "vehicles"],
    ["Collected this month", "collected_this_month", true], ["Outstanding", "outstanding", true],
    ["Vehicle documents expiring (30 days)", "vehicle_docs_expiring_30d"], ["LLR expiring (30 days)", "llr_expiring_30d"],
  ];
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map(([label, key, money]) => (
        <div key={key} className="card">
          <p className="text-xs text-slate-500">{label}</p>
          <p className="mt-1 text-2xl font-semibold">{q.data ? (money ? inr(q.data[key]) : q.data[key]) : "…"}</p>
        </div>
      ))}
    </div>
  );
}

function Crud({ path, fields, columns, add, editable }: { path: string; fields: Field[]; columns: Column[]; add: string; editable?: boolean }) {
  const [edit, setEdit] = useState<Row | null>(null);
  const all: Column[] = editable ? [...columns, { label: "", value: (r) => (
    <button className="link" onClick={() => { setEdit(r); window.scrollTo(0, 0); }}>Edit</button>) }] : columns;
  return (<>
    <Form key={edit?.id ?? "new"} fields={fields} initial={edit ?? undefined} onDone={() => setEdit(null)}
      submit={edit ? "Save changes" : add}
      onSubmit={(d) => (edit ? api(`${path}${edit.id}/`, d, "PATCH") : api(path, d))} />
    <Table path={path} columns={all} />
  </>);
}

export const Students = () => (
  <Crud path="students/" add="Add student" editable fields={[
    { name: "name", label: "Full name", required: true }, { name: "phone", label: "Phone", required: true },
    { name: "email", label: "Email", type: "email" }, { name: "date_of_birth", label: "Date of birth", type: "date" },
    { name: "status", label: "Status", options: ["new", "active", "training", "completed", "cancelled", "on_hold"] },
    { name: "llr_number", label: "LLR number" }, { name: "llr_expiry", label: "LLR expiry", type: "date" },
    { name: "dl_number", label: "DL number" }, { name: "dl_expiry", label: "DL expiry", type: "date" },
  ]} columns={[col("ID", "code"), col("Name", "name"), col("Phone", "phone"), col("Status", "status"),
    date("LLR expiry", "llr_expiry"), date("DL expiry", "dl_expiry")]} />
);

export const Courses = () => (
  <>
    <Crud path="courses/" add="Add course" editable fields={[
      { name: "name", label: "Course name", required: true },
      { name: "category", label: "Category", required: true, options: ["Two Wheeler", "Four Wheeler", "LMV",
        "Heavy Motor Vehicle", "Refresher Training", "Advanced Driving", "Licence Renewal Assistance", "Driving Test Preparation"] },
      { name: "price", label: "Price (₹)", type: "number", required: true },
      { name: "class_count", label: "Number of classes", type: "number", required: true },
    ]} columns={[col("Name", "name"), col("Category", "category"), { label: "Price", value: (r) => inr(r.price) }, col("Classes", "class_count")]} />
    <h2 className="pt-4 font-semibold">Enrolments</h2>
    <Crud path="enrollments/" add="Enrol and invoice" fields={[
      { name: "student", label: "Student", required: true, from: { path: "students/", label: (r) => `${r.code} ${r.name}` } },
      { name: "course", label: "Course", required: true, from: { path: "courses/", label: (r) => r.name } },
      { name: "due_date", label: "Fee due date", type: "date", required: true },
    ]} columns={[col("Student", "student_name"), col("Course", "course_name"), { label: "Fee", value: (r) => inr(r.price) },
      { label: "Progress", value: (r) => `${r.completed} / ${r.class_count}` }]} />
  </>
);

export const Instructors = () => (
  <Crud path="instructors/" add="Add instructor" editable fields={[
    { name: "name", label: "Name", required: true }, { name: "phone", label: "Phone", required: true },
    { name: "licence_number", label: "Licence number", required: true },
    { name: "licence_expiry", label: "Licence expiry", type: "date", required: true },
  ]} columns={[col("Name", "name"), col("Phone", "phone"), col("Licence", "licence_number"), date("Expiry", "licence_expiry")]} />
);

export const Vehicles = () => (
  <Crud path="vehicles/" add="Add vehicle" editable fields={[
    { name: "registration_number", label: "Registration number", required: true },
    { name: "vehicle_type", label: "Type", required: true, options: ["Two Wheeler", "Car", "Heavy Vehicle"] },
    { name: "make_model", label: "Make and model" },
    ...["insurance", "fitness", "puc", "permit"].map((k) => ({ name: `${k}_expiry`, label: `${k.toUpperCase()} expiry`, type: "date" })),
  ]} columns={[col("Number", "registration_number"), col("Type", "vehicle_type"), date("Insurance", "insurance_expiry"),
    date("Fitness", "fitness_expiry"), date("PUC", "puc_expiry"), date("Permit", "permit_expiry")]} />
);

export function Schedule() {
  const client = useQueryClient();
  const enrolments = useRows("enrollments/");
  const [edit, setEdit] = useState<Row | null>(null);
  const set = useMutation({
    mutationFn: ({ id, status }: Row) => api(`sessions/${id}/status/`, { status }),
    onSuccess: () => client.invalidateQueries(),
  });
  return (
    <>
      <Form key={edit?.id ?? "new"} submit={edit ? "Reschedule" : "Book class"} initial={edit ?? undefined} onDone={() => setEdit(null)}
        onSubmit={(d) => (edit ? api(`sessions/${edit.id}/`, d, "PATCH") : api("sessions/", d))} fields={([
        { name: "enrollment", label: "Student / course", required: true,
          from: { path: "enrollments/", label: (r) => `${r.student_name} — ${r.course_name}` } },
        { name: "instructor", label: "Instructor", required: true, from: { path: "instructors/", label: (r) => r.name } },
        { name: "vehicle", label: "Vehicle", required: true, from: { path: "vehicles/", label: (r) => r.registration_number } },
        { name: "start", label: "Start", type: "datetime-local", required: true },
        { name: "end", label: "End", type: "datetime-local", required: true },
      ] as Field[]).filter((f) => !edit || f.name !== "enrollment")} />
      {!enrolments.data?.length && <p className="text-sm text-slate-500">Enrol a student in a course before booking classes.</p>}
      {set.error && <p role="alert" className="text-sm text-red-600">{set.error.message}</p>}
      <Table path="sessions/" columns={[
        { label: "When", value: (r) => when(r.start) }, col("Student", "student_name"),
        col("Instructor", "instructor_name"), col("Vehicle", "vehicle_number"), col("Status", "status"),
        { label: "Mark", value: (r) => ["scheduled", "confirmed"].includes(r.status) && (
          <div className="flex gap-3">
            <button className="link" onClick={() => { setEdit({ ...r, start: local(r.start), end: local(r.end) }); window.scrollTo(0, 0); }}>reschedule</button>
            {["completed", "no_show", "cancelled"].map((s) => (
            <button key={s} className="link" onClick={() => set.mutate({ id: r.id, status: s })}>{s.replace("_", " ")}</button>
          ))}</div>) },
      ]} />
    </>
  );
}

export function Finance() {
  // One key per payment attempt: a double click or retry cannot record it twice.
  const key = useRef(crypto.randomUUID());
  return (
    <>
      <Form submit="Record payment" onSubmit={async (d) => {
        await api("payments/", { ...d, idempotency_key: key.current });
        key.current = crypto.randomUUID();
      }} fields={[
        { name: "invoice", label: "Invoice", required: true,
          from: { path: "invoices/", label: (r) => `${r.number} ${r.student_name} (due ${inr(r.balance)})` } },
        { name: "amount", label: "Amount (₹)", type: "number", required: true },
        { name: "method", label: "Method", required: true, options: ["cash", "upi", "bank", "card"] },
        { name: "reference", label: "Reference" },
      ]} />
      <Table path="invoices/" columns={[col("Invoice", "number"), col("Student", "student_name"),
        { label: "Total", value: (r) => inr(r.total) }, { label: "Paid", value: (r) => inr(r.paid) },
        { label: "Balance", value: (r) => inr(r.balance) }, date("Due", "due_date")]} />
    </>
  );
}

export function Reminders() {
  const client = useQueryClient();
  const run = useMutation({
    mutationFn: (path: string) => api(path, {}),
    onSuccess: () => client.invalidateQueries(),
  });
  return (
    <>
      <p className="text-sm text-slate-600">WhatsApp and SMS sending is not connected yet. Use the WhatsApp link to send each message yourself, then mark it done.</p>
      <button className="btn" onClick={() => run.mutate("reminders/generate/")}>Check for due reminders</button>
      {run.error && <p className="text-sm text-red-600">{run.error.message}</p>}
      <Table path="reminders/?status=pending" columns={[col("Subject", "subject"), col("Message", "message"),
        { label: "Action", value: (r) => (
          <div className="flex gap-3">
            {r.phone && <a className="link" target="_blank" rel="noreferrer"
              href={`https://wa.me/${r.phone.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}?text=${encodeURIComponent(r.message)}`}>WhatsApp</a>}
            <button className="link" onClick={() => run.mutate(`reminders/${r.id}/done/`)}>Done</button>
          </div>) }]} />
    </>
  );
}

export function Documents() {
  const client = useQueryClient();
  const upload = useMutation({ mutationFn: (f: FormData) => api("documents/", f), onSuccess: () => client.invalidateQueries() });
  const students = useRows("students/");
  return (
    <>
      <form className="card grid gap-3 sm:grid-cols-4" onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        upload.mutate(new FormData(form), { onSuccess: () => form.reset() });
      }}>
        <select name="student" className="input" required defaultValue=""><option value="" disabled>Student…</option>
          {students.data?.map((s) => <option key={s.id} value={s.id}>{s.code} {s.name}</option>)}</select>
        <select name="kind" className="input" required>
          {["Photo", "Age proof", "Address proof", "Learner's licence", "Driving licence", "Other"].map((k) => <option key={k}>{k}</option>)}</select>
        <input name="file" type="file" className="input" accept=".pdf,.jpg,.jpeg,.png" required />
        <button className="btn" disabled={upload.isPending}>Upload (max 5 MB)</button>
        {upload.error && <p role="alert" className="col-span-full text-sm text-red-600">{upload.error.message}</p>}
      </form>
      <Table path="documents/" columns={[col("Student", "student_name"), col("Type", "kind"), col("File", "filename"),
        { label: "", value: (r) => <a className="link" href={`/api/documents/${r.id}/`}>Download</a> }]} />
    </>
  );
}

export function Staff() {
  const client = useQueryClient();
  const toggle = useMutation({
    mutationFn: (r: Row) => api(`users/${r.id}/`, { is_active: !r.is_active }, "PATCH"),
    onSuccess: () => client.invalidateQueries(),
  });
  return (
    <>
      <Form submit="Add staff login" onSubmit={(d) => api("users/", d)} fields={[
        { name: "name", label: "Name", required: true }, { name: "email", label: "Email", type: "email", required: true },
        { name: "role", label: "Role", required: true, options: ["receptionist", "accountant"] },
        { name: "password", label: "Password (10+ characters)", type: "password", required: true },
      ]} />
      <Table path="users/" columns={[col("Name", "name"), col("Email", "email"), col("Role", "role"),
        { label: "Access", value: (r) => r.role === "owner" ? "Owner" : (
          <button className="link" onClick={() => toggle.mutate(r)}>{r.is_active ? "Disable" : "Enable"}</button>) }]} />
    </>
  );
}
