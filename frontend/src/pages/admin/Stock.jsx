import { useEffect, useState } from "react";
import { api, fmt } from "../../api";
import Spinner from "../../components/Spinner";

export default function Stock() {
  const [data, setData] = useState(null);
  const [q, setQ] = useState("");
  const [movements, setMovements] = useState([]);
  const [adjust, setAdjust] = useState(null);
  const [delta, setDelta] = useState(0);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () => {
    api.get(`/admin/products?q=${encodeURIComponent(q)}&per_page=100`).then((r) => setData(r.data));
  };

  useEffect(load, [q]);
  useEffect(() => {
    api.get("/admin/stock/movements?limit=50").then((r) => setMovements(r.data));
  }, []);

  const saveAdjust = async () => {
    if (!delta) return;
    setSaving(true);
    await api.put(`/admin/products/${adjust.id}/stock`, { delta: Number(delta), type: "adjust", note });
    setSaving(false);
    setAdjust(null);
    setDelta(0);
    setNote("");
    load();
    api.get("/admin/stock/movements?limit=50").then((r) => setMovements(r.data));
  };

  if (!data) return <Spinner />;

  const low = data.items.filter((p) => p.stock <= 5);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-brand">Stock</h1>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-brand">Inventory</h2>
            <input className="input w-full sm:w-48" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div className="mt-3 max-h-[50vh] overflow-x-auto overflow-y-auto">
            <table className="table-base">
              <thead>
                <tr><th>Product</th><th>Barcode</th><th>Stock</th><th>Value</th><th></th></tr>
              </thead>
              <tbody>
                {data.items.map((p) => (
                  <tr key={p.id} className={p.stock <= 5 ? "bg-red-50/60" : ""}>
                    <td className="font-semibold">{p.name}</td>
                    <td className="text-xs">{p.barcode || "—"}</td>
                    <td className={p.stock <= 5 ? "font-bold text-red-600" : ""}>{p.stock} {p.unit}</td>
                    <td className="text-xs">{fmt(p.stock * p.cost_price)}</td>
                    <td>
                      <button className="btn-outline px-2 py-1 text-xs" onClick={() => { setAdjust(p); setDelta(0); setNote(""); }}>Adjust</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="font-display text-lg font-bold text-brand">Recent Movements</h2>
          <div className="mt-3 max-h-[50vh] overflow-x-auto overflow-y-auto">
            <table className="table-base">
              <thead>
                <tr><th>Product</th><th>Type</th><th>Qty</th><th>Balance</th><th>Note</th><th>Time</th></tr>
              </thead>
              <tbody>
                {movements.map((m) => (
                  <tr key={m.id}>
                    <td className="text-xs">#{m.product_id}</td>
                    <td><span className={`chip ${m.type === "sale" ? "chip-red" : m.type === "purchase" ? "chip-green" : "chip-blue"}`}>{m.type}</span></td>
                    <td className={m.qty < 0 ? "text-red-600" : "text-green-700"}>{m.qty > 0 ? "+" : ""}{m.qty}</td>
                    <td>{m.balance}</td>
                    <td className="text-xs text-neutral-400">{m.note || "—"}</td>
                    <td className="text-xs text-neutral-400">{new Date(m.created_at).toLocaleTimeString("en-GB")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {low.length > 0 && (
        <div className="mt-4 rounded-md bg-amber-50 p-4 text-sm text-amber-800">
          <b>Low stock alert:</b> {low.map((p) => `${p.name} (${p.stock})`).join(", ")}
        </div>
      )}

      {adjust && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-lg bg-white p-6">
            <h2 className="font-display text-lg font-bold text-brand">Adjust Stock</h2>
            <p className="mt-1 text-sm text-neutral-500">
              {adjust.name} — current: <b>{adjust.stock}</b>
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="label">Change (+ add / − remove)</label>
                <input type="number" className="input" value={delta} onChange={(e) => setDelta(e.target.value)} placeholder="e.g. +20 or -5" />
              </div>
              <div>
                <label className="label">Note</label>
                <input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. new purchase, damaged, returned" />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button className="btn-outline" onClick={() => setAdjust(null)}>Cancel</button>
              <button className="btn-primary" onClick={saveAdjust} disabled={saving}>
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
