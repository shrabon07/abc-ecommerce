import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api, fmt } from "../../api";
import Spinner from "../../components/Spinner";
import StatusChip from "../../components/StatusChip";

const STATUSES = ["", "pending", "confirmed", "processing", "shipped", "delivered", "completed", "cancelled"];

export default function AdminOrders() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const search = params.get("search") || "";
  const status = params.get("status") || "";
  const page = Number(params.get("page") || 1);

  useEffect(() => {
    setLoading(true);
    const q = new URLSearchParams({ per_page: 20, page });
    if (search) q.set("search", search);
    if (status) q.set("status", status);
    api.get(`/admin/orders?${q}`).then((r) => setData(r.data)).finally(() => setLoading(false));
  }, [search, status, page]);

  const setParam = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v); else next.delete(k);
    next.delete("page");
    setParams(next);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-brand">Orders</h1>
        <div className="flex gap-2">
          <input
            className="input w-full sm:w-56"
            placeholder="Search order no, name, phone…"
            defaultValue={search}
            onKeyDown={(e) => e.key === "Enter" && setParam("search", e.target.value.trim())}
          />
          <select className="input w-auto" value={status} onChange={(e) => setParam("status", e.target.value)}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s || "All statuses"}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <div className="card mt-4 overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Order</th><th>Customer</th><th>Total</th><th>Method</th>
                <th>Status</th><th>Payment</th><th>Source</th><th>Date</th><th></th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((o) => (
                <tr key={o.id} className="hover:bg-cream/50">
                  <td className="font-semibold text-brand">{o.order_no}</td>
                  <td>
                    {o.name}
                    <div className="text-xs text-neutral-400">{o.phone}</div>
                  </td>
                  <td className="font-semibold">{fmt(o.total)}</td>
                  <td className="uppercase text-xs">{o.payment_method}</td>
                  <td><StatusChip value={o.status} /></td>
                  <td><StatusChip value={o.payment_status} /></td>
                  <td className="uppercase text-xs">{o.source}</td>
                  <td className="text-xs text-neutral-500">{new Date(o.created_at).toLocaleString("en-GB")}</td>
                  <td>
                    <button className="btn-outline text-xs" onClick={() => navigate(`/admin/orders/${o.id}`)}>View</button>
                  </td>
                </tr>
              ))}
              {data.items.length === 0 && (
                <tr><td colSpan="9" className="py-8 text-center text-neutral-400">No orders found.</td></tr>
              )}
            </tbody>
          </table>
          {data.pages > 1 && (
            <div className="flex justify-center gap-2 p-3">
              <button className="btn-outline" disabled={page <= 1} onClick={() => setParam("page", page - 1)}>Prev</button>
              <span className="px-2 py-2 text-sm">{page} / {data.pages}</span>
              <button className="btn-outline" disabled={page >= data.pages} onClick={() => setParam("page", page + 1)}>Next</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
