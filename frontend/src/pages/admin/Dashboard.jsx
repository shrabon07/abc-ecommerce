import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, fmt } from "../../api";
import Spinner from "../../components/Spinner";
import StatusChip from "../../components/StatusChip";

export default function Dashboard() {
  const [d, setD] = useState(null);

  useEffect(() => {
    api.get("/admin/dashboard").then((r) => setD(r.data)).catch(() => {});
  }, []);

  if (!d) return <Spinner />;

  const monthMargin =
    d.month_sales > 0 ? Math.round((d.month_profit / d.month_sales) * 100) : 0;

  const cards = [
    { label: "Today's Sales", value: fmt(d.today_sales), sub: `${d.orders_today} orders today` },
    { label: "This Month", value: fmt(d.month_sales), sub: "Total revenue" },
    { label: "Today's Profit", value: fmt(d.today_profit), sub: "After cost of goods", profit: true },
    { label: "Month Profit", value: fmt(d.month_profit), sub: `${monthMargin}% margin`, profit: true },
    { label: "Orders", value: d.total_orders, sub: `${d.pending_orders} pending payment` },
    { label: "Customers", value: d.total_customers, sub: "Registered" },
    { label: "Products", value: d.total_products, sub: `${d.low_stock} low stock` },
  ];
  const maxDay = Math.max(...d.revenue_7d.map((x) => x.total), 1);
  const weekSales = d.revenue_7d.reduce((s, x) => s + x.total, 0);
  const weekProfit = d.revenue_7d.reduce((s, x) => s + x.profit, 0);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-brand">Dashboard</h1>

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-7">
        {cards.map((c) => (
          <div key={c.label} className={`card p-4 ${c.profit ? "border-green-200 bg-green-50/50" : ""}`}>
            <div className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{c.label}</div>
            <div className={`mt-1 text-lg font-bold sm:text-xl ${c.profit ? "text-green-700" : "text-brand"}`}>{c.value}</div>
            <div className="mt-1 text-[11px] text-neutral-400">{c.sub}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-1 font-display text-lg font-bold text-brand">Sales & Profit — Last 7 Days</h2>
          <p className="mb-4 text-xs text-neutral-500">
            Week total: {fmt(weekSales)} sales · <span className="font-semibold text-green-700">{fmt(weekProfit)} profit</span>
          </p>
          <div className="flex h-44 items-end gap-2">
            {d.revenue_7d.map((x) => (
              <div key={x.date} className="flex flex-1 flex-col items-center gap-1">
                <div className="flex w-full flex-1 items-end gap-0.5">
                  <div
                    className="w-full rounded-t bg-gradient-to-t from-brand to-brand-light"
                    style={{ height: `${Math.max((x.total / maxDay) * 100, 2)}%` }}
                    title={`${x.date}: sales ${fmt(x.total)}`}
                  />
                  <div
                    className="w-full rounded-t bg-green-500"
                    style={{ height: `${Math.max((x.profit / maxDay) * 100, 2)}%` }}
                    title={`${x.date}: profit ${fmt(x.profit)}`}
                  />
                </div>
                <span className="text-[10px] text-neutral-400">
                  {new Date(x.date).toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit" }).slice(0, 5)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-center gap-4 text-[11px] text-neutral-500">
            <span><span className="mr-1 inline-block h-2 w-2 rounded bg-brand" />Sales</span>
            <span><span className="mr-1 inline-block h-2 w-2 rounded bg-green-500" />Profit</span>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="mb-3 font-display text-lg font-bold text-brand">Top Products</h2>
          {d.top_products.length === 0 ? (
            <p className="text-sm text-neutral-400">No sales yet.</p>
          ) : (
            <ul className="space-y-2">
              {d.top_products.map((p) => (
                <li key={p.id} className="text-sm">
                  <div className="flex items-center justify-between">
                    <span className="truncate pr-2">{p.name}</span>
                    <span className="shrink-0 font-semibold text-brand">{p.qty} sold</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-neutral-500">
                    <span>{fmt(p.revenue)} revenue</span>
                    <span className="font-semibold text-green-700">{fmt(p.profit)} profit</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="card mt-6">
        <div className="flex items-center justify-between p-4">
          <h2 className="font-display text-lg font-bold text-brand">Recent Orders</h2>
          <Link to="/admin/orders" className="btn-outline text-xs">View all</Link>
        </div>
        <div className="overflow-x-auto">
        <table className="table-base">
          <thead>
            <tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th><th>Payment</th><th>Source</th><th>Time</th></tr>
          </thead>
          <tbody>
            {d.recent_orders.map((o) => (
              <tr key={o.id}>
                <td><Link to={`/admin/orders/${o.id}`} className="font-semibold text-brand">{o.order_no}</Link></td>
                <td>{o.name}</td>
                <td className="font-semibold">{fmt(o.total)}</td>
                <td><StatusChip value={o.status} /></td>
                <td><StatusChip value={o.payment_status} /></td>
                <td className="uppercase text-xs">{o.source}</td>
                <td className="text-xs text-neutral-500">{new Date(o.created_at).toLocaleString("en-GB")}</td>
              </tr>
            ))}
            {d.recent_orders.length === 0 && (
              <tr><td colSpan="7" className="text-center text-neutral-400">No orders yet.</td></tr>
            )}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}
