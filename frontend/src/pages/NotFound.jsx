import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center">
      <div className="font-display text-6xl font-bold text-brand">404</div>
      <p className="mt-2 text-neutral-500">The page you are looking for does not exist.</p>
      <Link to="/" className="btn-primary mt-6">Go Home</Link>
    </div>
  );
}
