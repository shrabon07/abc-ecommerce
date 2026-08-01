import { useEffect, useState } from "react";
import { api, fmt } from "../../api";
import Spinner from "../../components/Spinner";

const EMPTY = {
  name: "", sku: "", barcode: "", category_id: "", subcategory_id: "",
  price: "", sale_price: "", cost_price: "", stock: 0, unit: "pcs",
  description: "", image: "", featured: false, status: "active",
};

export default function Products() {
  const [data, setData] = useState(null);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [lookup, setLookup] = useState({ categories: [], subcategories: [] });
  const [show, setShow] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const load = () => {
    api.get(`/admin/products?q=${encodeURIComponent(q)}&page=${page}&per_page=20`).then((r) => setData(r.data));
  };

  useEffect(load, [q, page]);
  useEffect(() => {
    api.get("/admin/lookup").then((r) => setLookup({ categories: r.data.categories, subcategories: r.data.subcategories }));
  }, []);

  const openNew = () => { setEditing(null); setForm(EMPTY); setError(""); setShow(true); };
  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name, sku: p.sku || "", barcode: p.barcode || "", category_id: p.category_id || "",
      subcategory_id: p.subcategory_id || "", price: p.price, sale_price: p.sale_price || "",
      cost_price: p.cost_price || "", stock: p.stock, unit: p.unit || "pcs",
      description: p.description || "", image: p.image.replace(/^.*\/api\/uploads\//, "uploads/"),
      featured: p.featured, status: p.status,
    });
    setError("");
    setShow(true);
  };

  const upload = async (file) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const r = await api.post("/admin/upload", fd);
      setForm((f) => ({ ...f, image: r.data.path }));
    } catch (e) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    setError("");
    setSaving(true);
    try {
      if (editing) await api.put(`/admin/products/${editing.id}`, form);
      else await api.post("/admin/products", form);
      setShow(false);
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const del = async (p) => {
    if (!confirm(`Delete "${p.name}"?`)) return;
    await api.delete(`/admin/products/${p.id}`);
    load();
  };

  const set = (k) => (e) =>
    setForm({ ...form, [k]: k === "featured" ? e.target.checked : e.target.value });

  const subs = lookup.subcategories.filter((s) => String(s.category_id) === String(form.category_id));

  if (!data) return <Spinner />;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-brand">Products</h1>
        <div className="flex gap-2">
          <input className="input w-full sm:w-56" placeholder="Search…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
          <button className="btn-primary" onClick={openNew}>+ Add Product</button>
        </div>
      </div>

      <div className="card mt-4 overflow-x-auto">
        <table className="table-base">
          <thead>
            <tr><th>Image</th><th>Name</th><th>SKU/Barcode</th><th>Category</th><th>Price</th><th>Cost</th><th>Margin</th><th>Stock</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {data.items.map((p) => (
              <tr key={p.id} className="hover:bg-cream/50">
                <td><img src={p.image} alt="" className="h-10 w-10 rounded object-cover" /></td>
                <td className="font-semibold">{p.name}</td>
                <td className="text-xs">{p.barcode || p.sku || "—"}</td>
                <td className="text-xs">{p.category}{p.subcategory ? ` / ${p.subcategory}` : ""}</td>
                <td className="font-semibold">{fmt(p.sale_price || p.price)}</td>
                <td>{fmt(p.cost_price)}</td>
                <td>
                  {(() => {
                    const base = p.sale_price || p.price;
                    const m = base > 0 ? Math.round(((base - p.cost_price) / base) * 100) : 0;
                    return <span className={m < 10 ? "font-semibold text-red-600" : "font-semibold text-green-700"}>{m}%</span>;
                  })()}
                </td>
                <td>
                  <span className={p.stock <= 5 ? "font-bold text-red-600" : ""}>{p.stock}</span>
                </td>
                <td><span className={`chip ${p.status === "active" ? "chip-green" : "chip-gray"}`}>{p.status}</span></td>
                <td className="whitespace-nowrap">
                  <button className="btn-outline px-2 py-1 text-xs" onClick={() => openEdit(p)}>Edit</button>
                  <button className="btn-danger ml-1 px-2 py-1 text-xs" onClick={() => del(p)}>Del</button>
                </td>
              </tr>
            ))}
            {data.items.length === 0 && <tr><td colSpan="10" className="py-8 text-center text-neutral-400">No products.</td></tr>}
          </tbody>
        </table>
        {data.pages > 1 && (
          <div className="flex justify-center gap-2 p-3">
            <button className="btn-outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>
            <span className="px-2 py-2 text-sm">{page} / {data.pages}</span>
            <button className="btn-outline" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        )}
      </div>

      {show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-brand">
                {editing ? "Edit Product" : "Add Product"}
              </h2>
              <button className="text-neutral-400 hover:text-black" onClick={() => setShow(false)}>✕</button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label">Name *</label>
                <input className="input" value={form.name} onChange={set("name")} />
              </div>
              <div><label className="label">SKU</label><input className="input" value={form.sku} onChange={set("sku")} /></div>
              <div><label className="label">Barcode</label><input className="input" value={form.barcode} onChange={set("barcode")} /></div>
              <div>
                <label className="label">Category</label>
                <select className="input" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value, subcategory_id: "" })}>
                  <option value="">—</option>
                  {lookup.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Subcategory</label>
                <select className="input" value={form.subcategory_id} onChange={set("subcategory_id")}>
                  <option value="">—</option>
                  {subs.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div><label className="label">Price (৳)</label><input type="number" className="input" value={form.price} onChange={set("price")} /></div>
              <div><label className="label">Sale Price (৳)</label><input type="number" className="input" value={form.sale_price} onChange={set("sale_price")} /></div>
              <div><label className="label">Cost Price (৳)</label><input type="number" className="input" value={form.cost_price} onChange={set("cost_price")} /></div>
              <div><label className="label">Stock</label><input type="number" className="input" value={form.stock} onChange={set("stock")} /></div>
              <div>
                <label className="label">Unit</label>
                <select className="input" value={form.unit} onChange={set("unit")}>
                  {["pcs", "set", "pair", "meter", "pack"].map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Status</label>
                <select className="input" value={form.status} onChange={set("status")}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.featured} onChange={set("featured")} />
                  Featured product
                </label>
              </div>
              <div className="sm:col-span-2">
                <label className="label">Description</label>
                <textarea className="input" rows={3} value={form.description} onChange={set("description")} />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Image</label>
                <div className="flex flex-wrap items-center gap-3">
                  {form.image && <img src={form.image.startsWith("http") ? form.image : `/api/${form.image}`} alt="" className="h-14 w-14 rounded object-cover" />}
                  <input type="file" accept="image/*" className="input" onChange={(e) => e.target.files[0] && upload(e.target.files[0])} disabled={uploading} />
                </div>
                {uploading && <p className="mt-1 text-xs text-neutral-400">Uploading…</p>}
              </div>
            </div>

            {error && <div className="mt-3 rounded bg-red-50 p-2 text-sm text-red-700">{error}</div>}
            <div className="mt-5 flex justify-end gap-2">
              <button className="btn-outline" onClick={() => setShow(false)}>Cancel</button>
              <button className="btn-primary" onClick={save} disabled={saving}>
                {saving ? "Saving…" : "Save Product"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
