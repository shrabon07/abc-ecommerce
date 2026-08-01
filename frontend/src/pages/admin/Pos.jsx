import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api, fmt } from "../../api";

export default function Pos() {
  const [products, setProducts] = useState([]);
  const [q, setQ] = useState("");
  const [barcode, setBarcode] = useState("");
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState("");
  const [customers, setCustomers] = useState([]);
  const [cust, setCust] = useState("");
  const [walkin, setWalkin] = useState({ name: "", phone: "" });
  const [method, setMethod] = useState("cash");
  const [cashReceived, setCashReceived] = useState("");
  const [txnId, setTxnId] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);
  const scanRef = useRef(null);

  const load = useCallback((search = "") => {
    api.get(`/admin/products?q=${encodeURIComponent(search)}&per_page=40`).then((r) => setProducts(r.data.items));
  }, []);

  useEffect(() => {
    load();
    api.get("/admin/lookup").then((r) => setCustomers(r.data.customers));
  }, [load]);

  useEffect(() => {
    scanRef.current?.focus();
  }, [receipt]);

  const addById = (product, qty = 1) => {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const ex = prev.find((i) => i.product_id === product.id);
      if (ex) {
        if (ex.qty + qty > product.stock) return prev;
        return prev.map((i) => (i.product_id === product.id ? { ...i, qty: i.qty + qty } : i));
      }
      return [...prev, { product_id: product.id, name: product.name, price: Number(product.sale_price || product.price), cost: Number(product.cost_price || 0), stock: product.stock, qty }];
    });
  };

  const submitBarcode = (e) => {
    e.preventDefault();
    const code = barcode.trim().toLowerCase();
    if (!code) return;
    const p = products.find(
      (x) => (x.barcode || "").toLowerCase() === code || (x.sku || "").toLowerCase() === code
    );
    if (p) addById(p);
    else load(code);
    setBarcode("");
  };

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(s) ||
        (p.barcode || "").toLowerCase().includes(s) ||
        (p.sku || "").toLowerCase().includes(s)
    );
  }, [q, products]);

  const subtotal = cart.reduce((s, i) => s + i.qty * i.price, 0);
  const disc = Math.min(Math.max(Number(discount) || 0, 0), subtotal);
  const total = Math.max(subtotal - disc, 0);
  const costSum = cart.reduce((s, i) => s + i.qty * (i.cost || 0), 0);
  const saleProfit = Math.max(total - costSum, 0);
  const cash = Number(cashReceived) || 0;
  const change = method === "cash" && cash >= total ? cash - total : null;

  const selectedCust = customers.find((c) => String(c.id) === cust);
  const custName = selectedCust?.name || walkin.name;
  const custPhone = selectedCust?.phone || walkin.phone;

  const submitSale = async () => {
    setError("");
    if (cart.length === 0) return setError("Add at least one product");
    if (method !== "cash" && !txnId.trim()) return setError("Enter transaction ID");
    if (method === "cash" && change !== null && change < 0) return setError("Received amount is less than total");
    setSaving(true);
    try {
      const payload = {
        customer_id: selectedCust?.id || null,
        name: custName || "Walk-in Customer",
        phone: custPhone || "",
        items: cart.map((i) => ({ product_id: i.product_id, qty: i.qty })),
        discount: disc,
        payment_method: method,
        txn_id: txnId.trim() || null,
        cash_received: method === "cash" && cash >= total ? cash : null,
        note: note.trim() || null,
      };
      const res = await api.post("/admin/pos/sale", payload);
      setReceipt({ ...res.data.order, change: res.data.change });
      setCart([]);
      setDiscount("");
      setCashReceived("");
      setTxnId("");
      setNote("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="h-full">
      <h1 className="font-display text-2xl font-bold text-brand">Point of Sale</h1>
      <div className="mt-4 grid gap-5 xl:grid-cols-[1fr_420px]">
        {/* Left: products */}
        <div className="flex flex-col gap-4">
          <form onSubmit={submitBarcode} className="flex gap-2">
            <div className="flex-1">
              <label className="label">Scan / Type Barcode</label>
              <input
                ref={scanRef}
                className="input"
                placeholder="Scan barcode or SKU and press Enter…"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submitBarcode(e)}
              />
            </div>
            <button className="btn-primary mt-5" onClick={submitBarcode}>Add</button>
          </form>
          <div>
            <label className="label">Search Products</label>
            <input className="input" placeholder="Name, SKU or barcode…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div className="grid max-h-[60vh] grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {filtered.map((p) => (
              <button
                key={p.id}
                onClick={() => addById(p)}
                disabled={p.stock <= 0}
                className="card group relative flex flex-col overflow-hidden p-2 text-left transition hover:shadow-md disabled:opacity-40"
              >
                <img src={p.image} alt={p.name} className="h-16 w-full rounded object-cover" />
                <div className="mt-1 line-clamp-2 text-[11px] font-semibold leading-tight">{p.name}</div>
                <div className="text-xs font-bold text-brand">{fmt(p.sale_price || p.price)}</div>
                <div className={`text-[10px] ${p.stock <= 5 ? "text-red-600" : "text-neutral-400"}`}>Stock: {p.stock}</div>
                {p.stock <= 0 && <span className="absolute inset-0 flex items-center justify-center bg-white/70 text-[10px] font-bold text-red-600">OUT</span>}
              </button>
            ))}
            {filtered.length === 0 && <div className="col-span-full py-8 text-center text-sm text-neutral-400">No products found</div>}
          </div>
        </div>

        {/* Right: cart + payment */}
        <div className="card flex flex-col p-4">
          <h2 className="font-display text-lg font-bold text-brand">Current Sale</h2>
          <div className="mt-3 max-h-56 space-y-2 overflow-y-auto">
            {cart.map((i) => (
              <div key={i.product_id} className="flex items-center gap-2 rounded-md border border-neutral-100 bg-cream/50 p-2">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold">{i.name}</div>
                  <div className="text-xs text-neutral-500">{fmt(i.price)} each</div>
                </div>
                <button className="h-7 w-7 rounded border" onClick={() => { setCart((p) => p.map((x) => x.product_id === i.product_id ? { ...x, qty: x.qty - 1 } : x).filter((x) => x.qty > 0)); }}>−</button>
                <span className="w-6 text-center text-sm font-bold">{i.qty}</span>
                <button className="h-7 w-7 rounded border" onClick={() => { setCart((p) => p.map((x) => x.product_id === i.product_id && x.qty < x.stock ? { ...x, qty: x.qty + 1 } : x)); }}>+</button>
                <div className="w-16 text-right text-sm font-bold text-brand">{fmt(i.price * i.qty)}</div>
              </div>
            ))}
            {cart.length === 0 && <p className="py-6 text-center text-sm text-neutral-400">Cart is empty</p>}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <div>
              <label className="label">Customer</label>
              <select className="input" value={cust} onChange={(e) => setCust(e.target.value)}>
                <option value="">Walk-in / New</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} {c.phone ? `(${c.phone})` : ""}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Or New Customer</label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input className="input" placeholder="Name" value={walkin.name} onChange={(e) => setWalkin({ ...walkin, name: e.target.value })} />
                <input className="input" placeholder="Phone" value={walkin.phone} onChange={(e) => setWalkin({ ...walkin, phone: e.target.value })} />
              </div>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <div>
              <label className="label">Discount (৳)</label>
              <input type="number" className="input" value={discount} onChange={(e) => setDiscount(e.target.value)} />
            </div>
            <div>
              <label className="label">Payment Method</label>
              <select className="input" value={method} onChange={(e) => setMethod(e.target.value)}>
                <option value="cash">Cash</option>
                <option value="bkash">bKash</option>
                <option value="nagad">Nagad</option>
                <option value="cod">COD</option>
              </select>
            </div>
          </div>

          {method === "cash" ? (
            <div className="mt-2">
              <label className="label">Cash Received</label>
              <input type="number" className="input" value={cashReceived} onChange={(e) => setCashReceived(e.target.value)} placeholder={String(total)} />
              {change !== null && <div className="mt-1 text-sm font-semibold text-green-700">Change: {fmt(change)}</div>}
            </div>
          ) : (
            <div className="mt-2">
              <label className="label">Transaction ID</label>
              <input className="input" value={txnId} onChange={(e) => setTxnId(e.target.value)} placeholder="TXID from bKash/Nagad" />
            </div>
          )}

          <div className="mt-2">
            <label className="label">Note</label>
            <input className="input" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>

          <div className="mt-3 space-y-1 border-t border-neutral-200 pt-3 text-sm">
            <div className="flex justify-between"><span className="text-neutral-500">Subtotal</span><span>{fmt(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-neutral-500">Discount</span><span>−{fmt(disc)}</span></div>
            <div className="flex justify-between text-lg font-bold"><span className="text-brand">Total</span><span className="text-brand">{fmt(total)}</span></div>
            {cart.length > 0 && (
              <div className="flex justify-between text-green-700"><span className="font-semibold">Sale Profit</span><span className="font-bold">{fmt(saleProfit)}</span></div>
            )}
          </div>

          {error && <div className="mt-2 rounded bg-red-50 p-2 text-xs text-red-700">{error}</div>}
          <button className="btn-primary mt-3 w-full py-3 text-base" disabled={saving || cart.length === 0} onClick={submitSale}>
            {saving ? "Saving…" : "Complete Sale"}
          </button>
        </div>
      </div>

      {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}
    </div>
  );
}

function ReceiptModal({ receipt, onClose }) {
  const print = () => window.print();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-lg bg-white shadow-2xl">
        <div id="receipt-area" className="p-5 font-mono text-xs text-black">
          <div className="text-center">
            <img src="/api/uploads/logo.jpg" alt="" className="mx-auto h-12 w-12 rounded-full object-cover" />
            <div className="mt-1 text-sm font-bold">ABC SOURCING</div>
            <div>Cash on Delivery · bKash · Nagad</div>
            <div>Ph: +880-1811-015451</div>
          </div>
          <div className="mt-3 border-t border-dashed border-black pt-2">
            <div className="flex justify-between"><span>Order:</span><span className="font-bold">{receipt.order_no}</span></div>
            <div className="flex justify-between"><span>Date:</span><span>{new Date(receipt.created_at).toLocaleString("en-GB")}</span></div>
            <div className="flex justify-between"><span>Customer:</span><span>{receipt.name}</span></div>
            <div className="flex justify-between"><span>Cashier:</span><span>Admin</span></div>
          </div>
          <div className="mt-2 border-t border-dashed border-black pt-1">
            <div className="flex justify-between font-bold">
              <span>ITEM</span><span>QTY</span><span>AMOUNT</span>
            </div>
            {receipt.items.map((i) => (
              <div key={i.id} className="mt-1 flex justify-between gap-2">
                <span className="flex-1 truncate">{i.name}</span>
                <span>{i.qty}</span>
                <span>{fmt(i.total)}</span>
              </div>
            ))}
          </div>
          <div className="mt-2 border-t border-dashed border-black pt-1">
            <div className="flex justify-between"><span>Subtotal</span><span>{fmt(receipt.subtotal)}</span></div>
            {receipt.discount > 0 && <div className="flex justify-between"><span>Discount</span><span>−{fmt(receipt.discount)}</span></div>}
            <div className="flex justify-between text-sm font-bold"><span>TOTAL</span><span>{fmt(receipt.total)}</span></div>
            {receipt.cash_received != null && <div className="flex justify-between"><span>Cash</span><span>{fmt(receipt.cash_received)}</span></div>}
            {receipt.change != null && <div className="flex justify-between"><span>Change</span><span>{fmt(receipt.change)}</span></div>}
            {receipt.profit != null && <div className="flex justify-between font-bold"><span>PROFIT</span><span>{fmt(receipt.profit)}</span></div>}
            <div className="flex justify-between"><span>Payment</span><span className="uppercase">{receipt.payment_method}</span></div>
          </div>
          <div className="mt-3 text-center text-[10px]">Thank you for shopping with ABC Sourcing!</div>
        </div>
        <div className="flex gap-2 p-4 no-print">
          <button className="btn-primary flex-1" onClick={print}>Print Receipt</button>
          <button className="btn-outline" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
