import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../../api";
import Spinner from "../../components/Spinner";

export default function NewsDetail() {
  const { id } = useParams();
  const [item, setItem] = useState(null);

  useEffect(() => {
    api.get(`/news/${id}`).then((r) => setItem(r.data)).catch(() => setItem(null));
  }, [id]);

  if (!item) return <Spinner />;

  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <Link to="/news" className="btn-ghost text-xs">← Back to news</Link>
      <h1 className="mt-4 font-display text-3xl font-bold text-brand">{item.title}</h1>
      <div className="mt-2 text-xs text-neutral-500">
        Published {new Date(item.published_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
      </div>
      {item.image && (
        <img src={item.image} alt={item.title} className="mt-6 w-full rounded-lg object-cover" />
      )}
      <div className="mt-6 space-y-3 text-neutral-700">
        {item.body.split("\n").filter(Boolean).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </article>
  );
}
