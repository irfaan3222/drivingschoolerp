import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FormEvent, ReactNode, useState } from "react";
import { list, Row } from "./api";

export type Field = {
  name: string; label: string; type?: string; required?: boolean;
  options?: string[]; from?: { path: string; label: (r: Row) => string };
};
export type Column = { label: string; value: (r: Row) => ReactNode };

export const useRows = (path: string, enabled = true) =>
  useQuery({ queryKey: [path], queryFn: () => list(path), enabled });

function Input({ field, value }: { field: Field; value?: any }) {
  const remote = useRows(field.from?.path ?? "", !!field.from);
  const common = { name: field.name, required: field.required, className: "input", defaultValue: value ?? "" };
  if (field.from || field.options)
    return (
      <select {...common} key={remote.data?.length ?? 0}>
        <option value="" disabled>Select…</option>
        {field.options?.map((o) => <option key={o} value={o}>{o}</option>)}
        {remote.data?.map((r) => <option key={r.id} value={r.id}>{field.from!.label(r)}</option>)}
      </select>
    );
  return <input {...common} type={field.type ?? "text"} step={field.type === "number" ? "any" : undefined} />;
}

export function Form({ fields, submit, onSubmit, initial, onDone }: {
  fields: Field[]; submit: string; onSubmit: (data: Row) => Promise<unknown>; initial?: Row; onDone?: () => void;
}) {
  const client = useQueryClient();
  const save = useMutation({ mutationFn: onSubmit, onSuccess: () => client.invalidateQueries() });
  const handle = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data: Row = {};
    new FormData(form).forEach((v, k) => {
      if (v === "" && !initial) return;
      data[k] = fields.find((f) => f.name === k)?.type === "datetime-local" ? new Date(v as string).toISOString() : v;
    });
    save.mutate(data, { onSuccess: () => { form.reset(); onDone?.(); } });
  };
  return (
    <form onSubmit={handle} className="card grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {fields.map((f) => (
        <label key={f.name} className="text-xs font-medium text-slate-600">
          {f.label}{f.required && " *"}
          <Input field={f} value={initial?.[f.name]} />
        </label>
      ))}
      <div className="flex items-end gap-3"><button className="btn" disabled={save.isPending}>{submit}</button>
        {initial && <button type="button" className="link pb-2" onClick={onDone}>Cancel edit</button>}</div>
      {save.error && <p role="alert" className="col-span-full text-sm text-red-600">{save.error.message}</p>}
    </form>
  );
}

export function Table({ path, columns }: { path: string; columns: Column[] }) {
  const q = useRows(path);
  const [search, setSearch] = useState("");
  if (q.isLoading) return <p className="text-sm">Loading…</p>;
  if (q.error) return <p className="text-sm text-red-600">{q.error.message}</p>;
  const rows = (q.data ?? []).filter((r) => JSON.stringify(r).toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="card space-y-3">
      <input className="input max-w-xs" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-slate-500">
            <tr>{columns.map((c) => <th key={c.label} className="py-2 pr-4 font-medium">{c.label}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-[#e8ecf2]">
                {columns.map((c) => <td key={c.label} className="py-2 pr-4">{c.value(r)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="py-6 text-center text-sm text-slate-500">No records yet.</p>}
      </div>
    </div>
  );
}
