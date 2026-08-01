import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../../api";
import ProductCard from "../../components/ProductCard";
import Spinner from "../../components/Spinner";

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [cats, setCats] = useState([]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const q = params.get("q") || "";
  const category_id = params.get("category_id") || "";
  const subcategory_id = params.get("subcategory_id") || "";
  const sort = params.get("sort") || "new";
  const page = Number(params.get("page") || 1);

  const activeCat = cats.find((c) => String(c.id) === String(category_id));

  useEffect(() => {
    api.get("/categories").then((r) => setCats(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const query = new URLSearchParams({ per_page: 12, sort });
    if (q) query.set("q", q);
    if (category_id) query.set("category_id", category_id);
    if (subcategory_id) query.set("subcategory_id", subcategory_id);
    query.set("page", page);
    api
      .get(`/products?${query}`)
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
  }, [q, category_id, subcategory_id, sort, page]);

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    setShowFilters(false);
    setParams(next);
  };

  const goPage = useCallback(
    (p) => {
      const next = new URLSearchParams(params);
      next.set("page", p);
      setParams(next);
    },
    [params, setParams]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-brand">Shop</h1>
      <p className="mt-1 text-sm text-neutral-500">
        {activeCat ? activeCat.name : "All products"}
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[240px_1fr]">
        <button
          className="btn-outline mb-1 w-full justify-between lg:hidden"
          onClick={() => setShowFilters(!showFilters)}
        >
          <span>Filters</span>
          <span>{showFilters ? "−" : "+"}</span>
        </button>

        <aside className={`space-y-6 ${showFilters ? "block" : "hidden lg:block"}`}>
          <div>
            <h3 className="label">Search</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setParam("q", e.target.q.value.trim());
              }}
            >
              <input name="q" defaultValue={q} placeholder="Search products…" className="input" />
              <button className="btn-primary mt-2 w-full">Search</button>
            </form>
          </div>

          <div>
            <h3 className="label">Category</h3>
            <div className="space-y-1">
              <button
                onClick={() => { setParam("category_id", ""); }}
                className={`block w-full rounded px-2 py-1.5 text-left text-sm ${!category_id ? "bg-brand font-semibold text-cream" : "text-neutral-700 hover:bg-cream"}`}
              >
                All
              </button>
              {cats.map((c) => (
                <div key={c.id}>
                  <button
                    onClick={() => setParam("category_id", c.id)}
                    className={`block w-full rounded px-2 py-1.5 text-left text-sm ${String(c.id) === String(category_id) ? "bg-brand font-semibold text-cream" : "text-neutral-700 hover:bg-cream"}`}
                  >
                    {c.name}
                  </button>
                  {String(c.id) === String(category_id) && (
                    <div className="ml-3 space-y-0.5">
                      {c.subcategories.map((s) => (
                        <button
                          key={s.id}
                          onClick={() => setParam("subcategory_id", s.id)}
                          className={`block w-full rounded px-2 py-1 text-left text-xs ${String(s.id) === String(subcategory_id) ? "font-bold text-brand-light" : "text-neutral-500 hover:text-brand"}`}
                        >
                          {s.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </aside>

        <div>
          <div className="mb-4 flex items-center justify-between gap-3">
            <span className="text-sm text-neutral-500">
              {data ? `${data.total} products` : "…"}
            </span>
            <select
              value={sort}
              onChange={(e) => setParam("sort", e.target.value)}
              className="input w-auto"
            >
              <option value="new">Newest</option>
              <option value="name">Name (A-Z)</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

          {loading ? (
            <Spinner />
          ) : !data || data.items.length === 0 ? (
            <div className="card p-10 text-center text-neutral-500">
              No products found.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                {data.items.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
              {data.pages > 1 && (
                <div className="mt-8 flex justify-center gap-2">
                  <button
                    className="btn-outline"
                    disabled={page <= 1}
                    onClick={() => goPage(page - 1)}
                  >
                    Prev
                  </button>
                  <span className="px-3 py-2 text-sm font-semibold text-brand">
                    Page {page} / {data.pages}
                  </span>
                  <button
                    className="btn-outline"
                    disabled={page >= data.pages}
                    onClick={() => goPage(page + 1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
