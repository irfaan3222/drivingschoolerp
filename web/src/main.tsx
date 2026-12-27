import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, NavLink, Route, Routes } from "react-router-dom";
import { api, signOut } from "./api";
import "./index.css";
import * as P from "./pages";
import { Website } from "./Website";

const OFFICE = ["owner", "receptionist"];
const ALL = [...OFFICE, "accountant"];

const Icon = ({ d }: { d: string }) => (
  <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

// Menu visibility only; the API enforces permissions on every request.
const NAV = [
  { path: "/dashboard", label: "Dashboard", icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0h6", page: P.Dashboard, roles: ALL },
  { path: "/students", label: "Students", icon: "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zm14 10v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75", page: P.Students, roles: OFFICE },
  { path: "/documents", label: "Documents", icon: "M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8", page: P.Documents, roles: OFFICE },
  { path: "/courses", label: "Courses & Enrolments", icon: "M4 19.5A2.5 2.5 0 016.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z", page: P.Courses, roles: OFFICE },
  { path: "/schedule", label: "Class Scheduling", icon: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z", page: P.Schedule, roles: OFFICE },
  { path: "/instructors", label: "Instructors", icon: "M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z", page: P.Instructors, roles: OFFICE },
  { path: "/vehicles", label: "Vehicles", icon: "M5 17H3v-5l2-5h14l2 5v5h-2m-12 0a2 2 0 104 0m4 0a2 2 0 104 0m-8 0h4", page: P.Vehicles, roles: OFFICE },
  { path: "/finance", label: "Finance & Payments", icon: "M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6", page: P.Finance, roles: ALL },
  { path: "/reminders", label: "Reminders", icon: "M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0", page: P.Reminders, roles: OFFICE },
  { path: "/staff", label: "Staff", icon: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z", page: P.Staff, roles: ["owner"] },
];

function Shell() {
  const me = useQuery({ queryKey: ["me"], queryFn: () => api("auth/me/") });
  if (me.error) return <P.SignIn />;
  if (!me.data) return <p className="p-6 text-sm">Loading…</p>;
  const items = NAV.filter((n) => n.roles.includes(me.data.role));
  return (
    <div className="min-h-screen md:flex">
      <aside className="bg-[#172033] p-3 text-white md:w-60 md:shrink-0">
        <div className="flex items-center gap-2.5 px-2 pb-3 pt-1">
          <img src="/logo.png" alt="Goodluck Driving School" className="h-9 w-9 shrink-0 rounded-lg bg-white object-contain p-0.5" />
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-semibold">{me.data.school || "Goodluck Driving School"}</p>
            <p className="text-[11px] text-slate-400">ERP Portal</p>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto md:flex-col">
          {items.map((n) => (
            <NavLink key={n.path} to={n.path} end className={({ isActive }) =>
              `flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm transition ${isActive ? "bg-[#3867e8] text-white" : "text-slate-300 hover:bg-white/10"}`}>
              <Icon d={n.icon} />
              <span>{n.label}</span>
            </NavLink>
          ))}
          <a href="/" className="flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm text-slate-400 transition hover:bg-white/10 hover:text-white">
            <Icon d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" />
            <span>Website</span>
          </a>
          <button onClick={signOut} className="flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm text-slate-400 transition hover:bg-white/10 hover:text-white">
            <Icon d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
            <span>Sign out</span>
          </button>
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

function App() {
  return (
    <Routes>
      <Route path="/" element={<Website />} />
      <Route path="/*" element={<Shell />} />
    </Routes>
  );
}

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <BrowserRouter><App /></BrowserRouter>
  </QueryClientProvider>,
);
