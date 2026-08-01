import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, fmt } from "../../api";
import Spinner from "../../components/Spinner";
import StatusChip from "../../components/StatusChip";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/orders/my").then((r) => setOrders(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-brand">My Orders</h1>
      {orders.length === 0 ? (
        <div className="card mt-6 p-10 text-center text-neutral-500">
          You have no orders yet.{" "}
          <Link to="/shop" className="font-semibold text-brand">Start shopping</Link>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {orders.map((o) => (
            <Link key={o.id} to={`/orders/${o.id}`} className="card flex flex-wrap items-center gap-4 p-4 transition hover:shadow-md">
              <div className="min-w-0 flex-1">
                <div className="font-bold text-brand">{o.order_no}</div>
                <div className="text-xs text-neutral-500">
                  {new Date(o.created_at).toLocaleString("en-GB")}
                </div>
              </div>
              <div className="font-bold">{fmt(o.total)}</div>
              <StatusChip value={o.status} />
              <StatusChip value={o.payment_status} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
