import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, fmt } from "../../api";
import { useAuth } from "../../store/auth";
import { useCart } from "../../store/cart";

const METHODS = [
  { id: "cod", label: "Cash on Delivery", desc: "Pay when you receive the order" },
  { id: "bkash", label: "bKash (Manual)", desc: "Send money to 01811-015451, enter TXID" },
  { id: "nagad", label: "Nagad (Manual)", desc: "Send money to 01805-077080, enter TXID" },
];

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    email: user?.email || "",
    address: user?.address || "",
    payment_method: "cod",
    txn_id: "",
    note: "",
  });
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (items.length === 0 && !done)
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-brand">Nothing to checkout</h1>
        <Link to="/shop" className="btn-primary mt-6">Go Shopping</Link>
      </div>
    );

  const placeOrder = async (e) => {
    e.preventDefault();
    setError("");
    setPlacing(true);
    try {
      const res = await api.post("/orders/checkout", {
        customer_id: user?.id,
        name: form.name,
        phone: form.phone,
        email: form.email || null,
        address: form.address,
        payment_method: form.payment_method,
        txn_id: form.txn_id || null,
        note: form.note || null,
        items: items.map((i) => ({ product_id: i.product_id, qty: i.qty })),
      });
      clear();
      setDone(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setPlacing(false);
    }
  };

  if (done)
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl">✓</div>
        <h1 className="mt-4 font-display text-3xl font-bold text-brand">Order Placed!</h1>
        <p className="mt-2 text-neutral-600">
          Your order number is{" "}
          <span className="font-bold text-brand">{done.order_no}</span>
        </p>
        <p className="mt-1 text-sm text-neutral-500">
          {done.payment_status === "pending"
            ? "We will contact you to confirm the order."
            : "Payment confirmed."}
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/shop" className="btn-primary">Continue Shopping</Link>
          <Link to="/track" className="btn-outline">Track Order</Link>
        </div>
      </div>
    );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-brand">Checkout</h1>
      <form onSubmit={placeOrder} className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <div className="card p-5">
            <h2 className="mb-3 font-display text-lg font-bold text-brand">Delivery Details</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="label">Full Name *</label>
                <input className="input" value={form.name} onChange={set("name")} required />
              </div>
              <div>
                <label className="label">Phone *</label>
                <input className="input" value={form.phone} onChange={set("phone")} required placeholder="01XXXXXXXXX" />
              </div>
              <div>
                <label className="label">Email</label>
                <input type="email" className="input" value={form.email} onChange={set("email")} />
              </div>
              <div>
                <label className="label">Address</label>
                <input className="input" value={form.address} onChange={set("address")} placeholder="House, Road, Area, City" />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Order Note (optional)</label>
                <input className="input" value={form.note} onChange={set("note")} placeholder="Any special instruction…" />
              </div>
            </div>
          </div>

          <div className="card p-5">
            <h2 className="mb-3 font-display text-lg font-bold text-brand">Payment Method</h2>
            <div className="space-y-2">
              {METHODS.map((m) => (
                <label
                  key={m.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-md border p-3 ${form.payment_method === m.id ? "border-brand bg-cream" : "border-neutral-200"}`}
                >
                  <input
                    type="radio"
                    name="payment_method"
                    value={m.id}
                    checked={form.payment_method === m.id}
                    onChange={set("payment_method")}
                    className="mt-1"
                  />
                  <div>
                    <div className="font-semibold text-neutral-800">{m.label}</div>
                    <div className="text-xs text-neutral-500">{m.desc}</div>
                  </div>
                </label>
              ))}
            </div>
            {(form.payment_method === "bkash" || form.payment_method === "nagad") && (
              <div className="mt-3">
                <label className="label">Transaction ID (TXID) *</label>
                <input className="input" value={form.txn_id} onChange={set("txn_id")} required placeholder="Enter your send-money TXID" />
              </div>
            )}
          </div>

          {error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        </div>

        <aside className="card h-fit p-5">
          <h2 className="font-display text-lg font-bold text-brand">Order Summary</h2>
          <div className="mt-3 max-h-60 space-y-2 overflow-auto text-sm">
            {items.map((i) => (
              <div key={i.product_id} className="flex justify-between gap-2">
                <span className="truncate text-neutral-600">{i.name} × {i.qty}</span>
                <span className="font-semibold">{fmt(i.price * i.qty)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-1.5 border-t border-neutral-200 pt-3 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-500">Subtotal</span>
              <span className="font-semibold">{fmt(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Delivery</span>
              <span className="font-semibold">Free</span>
            </div>
            <div className="flex justify-between text-base font-bold">
              <span>Total</span>
              <span className="text-brand">{fmt(subtotal)}</span>
            </div>
          </div>
          <button className="btn-primary mt-4 w-full py-3 text-base" disabled={placing}>
            {placing ? "Placing order…" : "Place Order"}
          </button>
        </aside>
      </form>
    </div>
  );
}
