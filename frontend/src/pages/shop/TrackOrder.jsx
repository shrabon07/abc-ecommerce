import { useState } from "react";
import { api, fmt } from "../../api";
import StatusChip from "../../components/StatusChip";

export default function TrackOrder() {
  const [form, setForm] = useState({ order_no: "", email: "" });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);
    try {
      const r = await api.post("/orders/track", form);
      setResult(r.data);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-3xl font-bold text-brand">Track Order</h1>
      <form onSubmit={submit} className="card mt-6 space-y-4 p-6">
        <div>
          <label className="label">Order Number</label>
          <input className="input" required value={form.order_no} onChange={(e) => setForm({ ...form, order_no: e.target.value })} placeholder="ORD-XXXXXX" />
        </div>
        <div>
          <label className="label">Email used at checkout</label>
          <input type="email" className="input" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        {error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        <button className="btn-primary w-full py-3">Track</button>
      </form>

      {result && (
        <div className="card mt-6 p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-bold text-brand">{result.order_no}</div>
              <div className="text-xs text-neutral-500">
                {new Date(result.created_at).toLocaleString("en-GB")}
              </div>
            </div>
            <div className="text-right">
              <div className="font-display text-xl font-bold text-brand">{fmt(result.total)}</div>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <StatusChip value={result.status} />
            <StatusChip value={result.payment_status} />
          </div>
        </div>
      )}
    </div>
  );
}
