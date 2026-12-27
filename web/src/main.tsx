import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, NavLink, Route, Routes } from "react-router-dom";
import { api, signOut } from "./api";
import "./index.css";
import * as P from "./pages";

const OFFICE = ["owner", "receptionist"];
const ALL = [...OFFICE, "accountant"];
// Menu visibility only; the API enforces permissions on every request.
const NAV = [
  { path: "/", label: "Dashboard", page: P.Dashboard, roles: ALL },
  { path: "/students", label: "Students", page: P.Students, roles: OFFICE },
  { path: "/documents", label: "Documents", page: P.Documents, roles: OFFICE },
  { path: "/courses", label: "Courses & Enrolments", page: P.Courses, roles: OFFICE },
  { path: "/schedule", label: "Class Scheduling", page: P.Schedule, roles: OFFICE },
  { path: "/instructors", label: "Instructors", page: P.Instructors, roles: OFFICE },
  { path: "/vehicles", label: "Vehicles", page: P.Vehicles, roles: OFFICE },
  { path: "/finance", label: "Finance & Payments", page: P.Finance, roles: ALL },
  { path: "/reminders", label: "Reminders", page: P.Reminders, roles: OFFICE },
  { path: "/staff", label: "Staff", page: P.Staff, roles: ["owner"] },
];

function Shell() {
  const me = useQuery({ queryKey: ["me"], queryFn: () => api("auth/me/") });
  if (me.error) return <P.SignIn />;
  if (!me.data) return <p className="p-6 text-sm">Loading…</p>;
  const items = NAV.filter((n) => n.roles.includes(me.data.role));
  return (
    <div className="min-h-screen md:flex">
      <aside className="bg-[#172033] p-3 text-white md:w-56 md:shrink-0">
        <p className="px-3 py-2 font-semibold">{me.data.school}</p>
        <nav className="flex gap-1 overflow-x-auto md:flex-col">
          {items.map((n) => (
            <NavLink key={n.path} to={n.path} end className={({ isActive }) =>
              `whitespace-nowrap rounded-lg px-3 py-2 text-sm ${isActive ? "bg-[#3867e8]" : "text-slate-300"}`}>{n.label}</NavLink>
          ))}
          <button onClick={signOut} className="px-3 py-2 text-left text-sm text-slate-400">Sign out</button>
        </nav>
      </aside>
      <main className="min-w-0 flex-1 space-y-4 p-4 md:p-6">
        {items.length ? (
          <Routes>
            {items.map((n) => <Route key={n.path} path={n.path}
              element={<><h1 className="text-2xl font-semibold">{n.label}</h1><n.page /></>} />)}
            <Route path="*" element={<Navigate to={items[0].path} replace />} />
          </Routes>
        ) : <p className="text-sm">No screens are available for your role.</p>}
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <BrowserRouter><Shell /></BrowserRouter>
  </QueryClientProvider>,
);
