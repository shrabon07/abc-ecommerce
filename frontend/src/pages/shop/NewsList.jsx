import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api";
import Spinner from "../../components/Spinner";

export default function NewsList() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/news").then((r) => setNews(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-brand">News & Updates</h1>
      <div className="mt-6 space-y-4">
        {news.map((n) => (
          <Link key={n.id} to={`/news/${n.id}`} className="card block p-6 transition hover:shadow-md">
            <div className="text-xs font-semibold uppercase tracking-wide text-brand-light">
              {new Date(n.published_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-brand">{n.title}</h2>
            <p className="mt-2 text-sm text-neutral-600">{n.excerpt}</p>
          </Link>
        ))}
        {news.length === 0 && <p className="text-neutral-500">No news yet.</p>}
      </div>
    </div>
  );
}
