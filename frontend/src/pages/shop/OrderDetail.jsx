import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, fmt } from "../../api";
import Spinner from "../../components/Spinner";
import StatusChip from "../../components/StatusChip";

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api.get(`/orders/${id}`).then((r) => setOrder(r.data)).catch(() => setOrder(null));
  }, [id]);

  if (!order) return <Spinner />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex flex-wrap items-center gap-3">
        <Link to="/orders" className="btn-ghost text-xs">← Back</Link>
        <h1 className="font-display text-2xl font-bold text-brand">{order.order_no}</h1>
        <StatusChip value={order.status} />
        <StatusChip value={order.payment_status} />
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-[1fr_300px]">
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr><th>Product</th><th>Price</th><th>Qty</th><th className="text-right">Total</th></tr>
            </thead>
            <tbody>
              {order.items.map((i) => (
                <tr key={i.id}>
                  <td>{i.name}</td>
                  <td>{fmt(i.price)}</td>
                  <td>{i.qty}</td>
                  <td className="text-right font-semibold">{fmt(i.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>

        <div className="card h-fit p-5 text-sm">
          <h2 className="font-display text-lg font-bold text-brand">Summary</h2>
          <div className="mt-3 space-y-1.5">
            <div className="flex justify-between"><span className="text-neutral-500">Subtotal</span><span>{fmt(order.subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-neutral-500">Delivery</span><span>{fmt(order.shipping)}</span></div>
            {order.discount > 0 && (
              <div className="flex justify-between"><span className="text-neutral-500">Discount</span><span>−{fmt(order.discount)}</span></div>
            )}
            <div className="flex justify-between border-t pt-2 text-base font-bold"><span>Total</span><span className="text-brand">{fmt(order.total)}</span></div>
          </div>
          <div className="mt-4 border-t border-neutral-200 pt-3 text-xs text-neutral-500">
            <p><b>Payment:</b> {order.payment_method.toUpperCase()}</p>
            <p className="mt-1"><b>Phone:</b> {order.phone}</p>
            {order.address && <p className="mt-1"><b>Address:</b> {order.address}</p>}
            <p className="mt-1"><b>Placed:</b> {new Date(order.created_at).toLocaleString("en-GB")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
