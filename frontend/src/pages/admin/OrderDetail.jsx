import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, fmt } from "../../api";
import Spinner from "../../components/Spinner";
import StatusChip from "../../components/StatusChip";

export default function AdminOrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState("");
  const [payment, setPayment] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get(`/admin/orders/${id}`).then((r) => {
      setOrder(r.data);
      setStatus(r.data.status);
      setPayment(r.data.payment_status);
    });
  }, [id]);

  if (!order) return <Spinner />;

  const save = async () => {
    await api.put(`/admin/orders/${order.id}`, { status, payment_status: payment });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <div>
      <Link to="/admin/orders" className="btn-ghost text-xs">← Back to orders</Link>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-2xl font-bold text-brand">{order.order_no}</h1>
        <StatusChip value={order.status} />
        <StatusChip value={order.payment_status} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr><th>Product</th><th>Price</th><th>Cost</th><th>Qty</th><th className="text-right">Total</th><th className="text-right">Profit</th></tr>
            </thead>
            <tbody>
              {order.items.map((i) => (
                <tr key={i.id}>
                  <td>
                    {i.name}
                    <div className="text-xs text-neutral-400">Product #{i.product_id}</div>
                  </td>
                  <td>{fmt(i.price)}</td>
                  <td>{fmt(i.cost)}</td>
                  <td>{i.qty}</td>
                  <td className="text-right font-semibold">{fmt(i.total)}</td>
                  <td className="text-right font-semibold text-green-700">{fmt(i.profit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-4">
          <div className="card p-5 text-sm">
            <h2 className="font-display text-lg font-bold text-brand">Summary</h2>
            <div className="mt-3 space-y-1.5">
              <div className="flex justify-between"><span className="text-neutral-500">Subtotal</span><span>{fmt(order.subtotal)}</span></div>
              {order.discount > 0 && <div className="flex justify-between"><span className="text-neutral-500">Discount</span><span>−{fmt(order.discount)}</span></div>}
              <div className="flex justify-between text-base font-bold"><span>Total</span><span className="text-brand">{fmt(order.total)}</span></div>
              <div className="flex justify-between border-t pt-2 text-green-700"><span className="font-semibold">Profit</span><span className="font-bold">{fmt(order.profit)}</span></div>
            </div>
            <div className="mt-3 border-t pt-2 text-xs text-neutral-500">
              <p><b>Customer:</b> {order.name} · {order.phone}</p>
              {order.email && <p><b>Email:</b> {order.email}</p>}
              {order.address && <p><b>Address:</b> {order.address}</p>}
              <p><b>Payment:</b> {order.payment_method.toUpperCase()} {order.txn_id ? `· TXID ${order.txn_id}` : ""}</p>
              <p><b>Source:</b> {order.source.toUpperCase()}</p>
              <p><b>Placed:</b> {new Date(order.created_at).toLocaleString("en-GB")}</p>
              {order.note && <p><b>Note:</b> {order.note}</p>}
            </div>
          </div>

          <div className="card p-5">
            <h2 className="font-display text-lg font-bold text-brand">Update Order</h2>
            <div className="mt-3 space-y-3">
              <div>
                <label className="label">Order Status</label>
                <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
                  {["pending", "confirmed", "processing", "shipped", "delivered", "completed", "cancelled"].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Payment Status</label>
                <select className="input" value={payment} onChange={(e) => setPayment(e.target.value)}>
                  {["pending", "paid", "refunded"].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <button className="btn-primary w-full" onClick={save}>
                {saved ? "Saved ✓" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
