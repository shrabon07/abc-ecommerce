import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../api";
import { useAuth } from "../../store/auth";

export default function AdminLogin() {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await api.post("/auth/login", { ...form, role: "admin" });
      setSession(res.data.token, { ...res.data.user, role: "admin" });
      navigate("/admin");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-darker via-brand to-brand-light px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <img src="/api/uploads/logo.jpg" alt="ABC Sourcing" className="mx-auto h-16 w-16 rounded-full object-cover ring-2 ring-gold" />
          <h1 className="mt-3 font-display text-2xl font-bold text-gold">Staff Login</h1>
          <p className="text-xs text-cream/70">ABC Sourcing POS Admin</p>
        </div>
        <form onSubmit={submit} className="space-y-4 rounded-lg bg-white p-6 shadow-xl">
          <div>
            <label className="label">Email or username</label>
            <input className="input" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="label">Password</label>
            <input type="password" className="input" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          {error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</div>}
          <button className="btn-primary w-full py-3" disabled={busy}>
            {busy ? "Logging in…" : "Login"}
          </button>
        </form>
        <Link to="/" className="mt-4 block text-center text-xs text-cream/70 hover:text-gold">
          ← Back to store
        </Link>
      </div>
    </div>
  );
}
