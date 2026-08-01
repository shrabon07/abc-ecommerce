import { Link } from "react-router-dom";
import { fmt } from "../api";
import { useCart } from "../store/cart";

export default function ProductCard({ product }) {
  const { add } = useCart();
  const price = product.sale_price || product.price;
  const off = product.sale_price
    ? Math.round(((product.price - product.sale_price) / product.price) * 100)
    : 0;
  const out = product.stock <= 0;

  return (
    <div className="card group overflow-hidden">
      <Link to={`/shop/${product.id}`} className="block">
        <div className="relative aspect-square overflow-hidden bg-neutral-100">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {off > 0 && (
            <span className="absolute left-2 top-2 rounded bg-red-600 px-1.5 py-0.5 text-xs font-bold text-white">
              -{off}%
            </span>
          )}
          {out && (
            <span className="absolute right-2 top-2 rounded bg-neutral-800 px-1.5 py-0.5 text-xs font-bold text-white">
              Out of stock
            </span>
          )}
        </div>
        <div className="p-3">
          <div className="text-[11px] font-medium uppercase tracking-wide text-brand-light">
            {product.category}
          </div>
          <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold text-neutral-800">
            {product.name}
          </h3>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-base font-bold text-brand">{fmt(price)}</span>
            {product.sale_price && (
              <span className="text-xs text-neutral-400 line-through">
                {fmt(product.price)}
              </span>
            )}
          </div>
        </div>
      </Link>
      <div className="px-3 pb-3">
        <button
          className="btn w-full bg-brand text-cream hover:bg-brand-light disabled:opacity-40"
          disabled={out}
          onClick={() => add(product)}
        >
          {out ? "Out of stock" : "Add to cart"}
        </button>
      </div>
    </div>
  );
}
