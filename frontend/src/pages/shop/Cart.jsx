import { Link } from "react-router-dom";
import { fmt } from "../../api";
import { useCart } from "../../store/cart";

export default function Cart() {
  const { items, subtotal, setQty, remove } = useCart();

  if (items.length === 0)
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-brand">Your cart is empty</h1>
        <p className="mt-2 text-sm text-neutral-500">Add some products to get started.</p>
        <Link to="/shop" className="btn-primary mt-6">Continue Shopping</Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-brand">Shopping Cart</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          {items.map((i) => (
            <div key={i.product_id} className="card p-3">
              <div className="flex items-center gap-4">
                <img src={i.image} alt={i.name} className="h-20 w-20 shrink-0 rounded-md object-cover" />
                <div className="min-w-0 flex-1">
                  <Link to={`/shop/${i.product_id}`} className="block truncate font-semibold text-neutral-800 hover:text-brand">
                    {i.name}
                  </Link>
                  <div className="mt-1 text-sm font-bold text-brand">{fmt(i.price)}</div>
                </div>
                <button className="shrink-0 text-neutral-400 hover:text-red-600" onClick={() => remove(i.product_id)} aria-label="Remove">
                  ✕
                </button>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-3 sm:mt-0 sm:border-0 sm:pt-0">
                <div className="flex items-center rounded-md border border-neutral-300">
                  <button className="px-2.5 py-1.5" onClick={() => setQty(i.product_id, i.qty - 1)}>−</button>
                  <span className="w-8 text-center text-sm font-bold">{i.qty}</span>
                  <button className="px-2.5 py-1.5" onClick={() => setQty(i.product_id, i.qty + 1)}>+</button>
                </div>
                <div className="font-bold text-brand">{fmt(i.price * i.qty)}</div>
              </div>
            </div>
          ))}
        </div>

        <aside className="card h-fit p-5">
          <h2 className="font-display text-xl font-bold text-brand">Summary</h2>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-500">Subtotal</span>
              <span className="font-semibold">{fmt(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Delivery</span>
              <span className="font-semibold">Free</span>
            </div>
            <div className="flex justify-between border-t border-neutral-200 pt-2 text-base font-bold">
              <span>Total</span>
              <span className="text-brand">{fmt(subtotal)}</span>
            </div>
          </div>
          <Link to="/checkout" className="btn-primary mt-5 w-full py-3 text-base">
            Proceed to Checkout
          </Link>
          <Link to="/shop" className="btn-ghost mt-2 w-full">
            Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
