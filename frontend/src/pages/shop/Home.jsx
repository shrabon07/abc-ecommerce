import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api";
import ProductCard from "../../components/ProductCard";
import Spinner from "../../components/Spinner";

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [cats, setCats] = useState([]);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/products?featured=1&per_page=8"),
      api.get("/categories"),
      api.get("/news"),
    ])
      .then(([p, c, n]) => {
        setFeatured(p.data.items);
        setCats(c.data);
        setNews(n.data.slice(0, 3));
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-darker via-brand to-brand-light py-20 text-center">
        <div className="pointer-events-none absolute inset-0 opacity-10">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 20%, #e8c896 0, transparent 40%), radial-gradient(circle at 80% 80%, #e8c896 0, transparent 40%)",
            }}
          />
        </div>
        <div className="relative mx-auto max-w-3xl px-4">
          <img
            src="/api/uploads/logo.jpg"
            alt="ABC Sourcing"
            className="mx-auto mb-6 h-24 w-24 rounded-full object-cover ring-4 ring-gold"
          />
          <h1 className="font-display text-4xl font-bold text-gold sm:text-5xl">
            ABC Sourcing
          </h1>
          <p className="mt-4 text-lg text-cream/90">
            Premium fashion for men, women and kids.
          </p>
          <p className="mt-2 text-sm text-cream/70">
            Cash on delivery anywhere in Bangladesh · bKash / Nagad accepted
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/shop" className="btn-gold text-base">
              Shop Now
            </Link>
            <Link to="/track" className="btn border border-gold/60 px-4 py-2 text-sm font-semibold text-gold hover:bg-gold hover:text-brand-darker">
              Track Order
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-brand">
              Featured Products
            </h2>
            <p className="text-sm text-neutral-500">Handpicked for you</p>
          </div>
          <Link to="/shop" className="btn-outline">
            View all
          </Link>
        </div>
        {loading ? (
          <Spinner />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      <section className="bg-white py-12">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="mb-6 font-display text-2xl font-bold text-brand">
            Shop by Category
          </h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {cats.map((c) => (
              <Link
                key={c.id}
                to={`/shop?category_id=${c.id}`}
                className="group overflow-hidden rounded-lg border border-neutral-200 bg-cream p-6 text-center shadow-sm transition hover:shadow-md"
              >
                <div className="font-display text-2xl font-bold text-brand group-hover:text-brand-light">
                  {c.name}
                </div>
                <div className="mt-1 text-xs text-neutral-500">
                  {c.subcategories.length} categories
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {news.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="font-display text-2xl font-bold text-brand">
              Latest News
            </h2>
            <Link to="/news" className="btn-outline">
              All news
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {news.map((n) => (
              <Link key={n.id} to={`/news/${n.id}`} className="card p-5 transition hover:shadow-md">
                <div className="text-xs font-semibold uppercase tracking-wide text-brand-light">
                  {new Date(n.published_at).toLocaleDateString("en-GB", {
                    day: "numeric", month: "long", year: "numeric",
                  })}
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-brand">
                  {n.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-sm text-neutral-600">
                  {n.excerpt}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="bg-brand text-center py-10">
        <h2 className="font-display text-2xl font-bold text-gold">
          Ready to order?
        </h2>
        <p className="mt-2 text-cream/80">
          Delivery all over Bangladesh · Cash on Delivery available
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/shop" className="btn-gold text-base">Start Shopping</Link>
          <a href="tel:+8801811015451" className="btn border border-gold/60 px-4 py-2 text-sm font-semibold text-gold hover:bg-gold hover:text-brand-darker">
            Call +880-1811-015451
          </a>
        </div>
      </section>
    </div>
  );
}
