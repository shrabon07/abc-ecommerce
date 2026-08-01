import { useEffect, useMemo, useState } from "react";
import { api } from "../api";
import Spinner from "./Spinner";

export default function CrudPage({
  title,
  apiPath,
  columns,
  fields,
  options = {},
  searchable = false,
}) {
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState("");
  const [show, setShow] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    const url = searchable && q ? `${apiPath}?search=${encodeURIComponent(q)}` : apiPath;
    api.get(url).then((r) => setRows(r.data));
  };

  useEffect(load, [apiPath, q]);

  const empty = useMemo(
    () => Object.fromEntries(fields.map((f) => [f.key, f.default ?? ""])),
    [fields]
  );

  const openNew = () => { setEditing(null); setForm(empty); setError(""); setShow(true); };
  const openEdit = (row) => { setEditing(row); setForm({ ...empty, ...row }); setError(""); setShow(true); };

  const save = async () => {
    setError("");
    setSaving(true);
    try {
      const payload = Object.fromEntries(
        fields
          .filter((f) => !f.createOnly)
          .map((f) => [f.key, form[f.key] ?? ""])
      );
      if (editing) await api.put(`${apiPath}/${editing.id}`, payload);
      else await api.post(apiPath, payload);
      setShow(false);
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const del = async (row) => {
    if (!confirm(`Delete this record?`)) return;
    await api.delete(`${apiPath}/${row.id}`);
    load();
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (!rows) return <Spinner />;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-brand">{title}</h1>
        <div className="flex gap-2">
          {searchable && (
            <input className="input w-full sm:w-56" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
          )}
          <button className="btn-primary" onClick={openNew}>+ Add</button>
        </div>
      </div>

      <div className="card mt-4 overflow-x-auto">
        <table className="table-base">
          <thead>
            <tr>
              {columns.map((c) => <th key={c.key}>{c.label}</th>)}
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="hover:bg-cream/50">
                {columns.map((c) => (
                  <td key={c.key}>
                    {c.render ? c.render(row) : row[c.key] ?? "—"}
                  </td>
                ))}
                <td className="whitespace-nowrap">
                  <button className="btn-outline px-2 py-1 text-xs" onClick={() => openEdit(row)}>Edit</button>
                  <button className="btn-danger ml-1 px-2 py-1 text-xs" onClick={() => del(row)}>Del</button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={columns.length + 1} className="py-8 text-center text-neutral-400">No records.</td></tr>}
          </tbody>
        </table>
      </div>

      {show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-lg bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-brand">
                {editing ? `Edit ${title.slice(0, -1)}` : `Add ${title.slice(0, -1)}`}
              </h2>
              <button className="text-neutral-400 hover:text-black" onClick={() => setShow(false)}>✕</button>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {fields.map((f) => (
                <div key={f.key} className={f.full ? "sm:col-span-2" : ""}>
                  <label className="label">{f.label}{f.required ? " *" : ""}</label>
                  {f.type === "select" ? (
                    <select className="input" value={form[f.key] ?? ""} onChange={set(f.key)}>
                      <option value="">—</option>
                      {(options[f.key] || []).map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                  ) : f.type === "textarea" ? (
                    <textarea className="input" rows={3} value={form[f.key] ?? ""} onChange={set(f.key)} />
                  ) : (
                    <input
                      type={f.type || "text"}
                      className="input"
                      value={form[f.key] ?? ""}
                      onChange={set(f.key)}
                      required={f.required}
                    />
                  )}
                </div>
              ))}
            </div>
            {error && <div className="mt-3 rounded bg-red-50 p-2 text-sm text-red-700">{error}</div>}
            <div className="mt-5 flex justify-end gap-2">
              <button className="btn-outline" onClick={() => setShow(false)}>Cancel</button>
              <button className="btn-primary" onClick={save} disabled={saving}>
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
