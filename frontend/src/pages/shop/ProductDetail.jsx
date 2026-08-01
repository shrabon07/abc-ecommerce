import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, fmt } from "../../api";
import { useCart } from "../../store/cart";
import ProductCard from "../../components/ProductCard";
import Spinner from "../../components/Spinner";

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/products/${id}`)
      .then((r) => {
        setProduct(r.data);
        return api.get(`/products?category_id=${r.data.category_id}&per_page=4`);
      })
      .then((r) => setRelated(r.data.items.filter((p) => p.id !== Number(id))))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner />;
  if (!product)
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-brand">Product not found</h1>
        <Link to="/shop" className="btn-primary mt-4">Back to shop</Link>
      </div>
    );

  const price = product.sale_price || product.price;

  const handleAdd = () => {
    add(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav className="mb-4 text-xs text-neutral-500">
        <Link to="/shop" className="hover:text-brand">Shop</Link> /
        {product.category && (
          <>
            {" "}
            <Link to={`/shop?category_id=${product.category_id}`} className="hover:text-brand">
              {product.category}
            </Link>{" "}
            /
          </>
        )}{" "}
        <span className="text-brand">{product.name}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
          <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-brand-light">
            {product.category} {product.subcategory ? `· ${product.subcategory}` : ""}
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-brand">
            {product.name}
          </h1>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-brand">{fmt(price)}</span>
            {product.sale_price && (
              <span className="text-lg text-neutral-400 line-through">
                {fmt(product.price)}
              </span>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className={`chip ${product.stock > 5 ? "chip-green" : product.stock > 0 ? "chip-amber" : "chip-red"}`}>
              {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
            </span>
            {product.barcode && <span className="chip-gray">SKU: {product.barcode}</span>}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-neutral-600">
            {product.description || "No description available."}
          </p>

          <div className="mt-6 flex items-center gap-4">
            <div className="flex items-center rounded-md border border-neutral-300">
              <button className="px-3 py-2 text-lg" onClick={() => setQty(Math.max(1, qty - 1))}>
                −
              </button>
              <span className="w-10 text-center text-sm font-bold">{qty}</span>
              <button className="px-3 py-2 text-lg" onClick={() => setQty(Math.min(product.stock || 1, qty + 1))}>
                +
              </button>
            </div>
            <button
              className="btn-primary flex-1 py-3 text-base"
              disabled={product.stock <= 0}
              onClick={handleAdd}
            >
              {added ? "Added ✓" : "Add to Cart"}
            </button>
          </div>

          <div className="mt-6 rounded-lg bg-white p-4 text-sm text-neutral-600 shadow-sm">
            <h3 className="mb-1 font-bold text-brand">Delivery & Payment</h3>
            <ul className="list-disc space-y-1 pl-5">
              <li>Cash on delivery anywhere in Bangladesh</li>
              <li>bKash / Nagad manual payment available</li>
              <li>Exchange available within 3 days of delivery</li>
            </ul>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-4 font-display text-2xl font-bold text-brand">
            You may also like
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
