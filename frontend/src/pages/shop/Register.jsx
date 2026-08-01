import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../api";
import { useAuth } from "../../store/auth";

export default function Register() {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "", email: "", phone: "", address: "", city: "", password: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await api.post("/auth/register", form);
      setSession(res.data.token, { ...res.data.user, role: "customer" });
      navigate("/orders");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <div className="card p-6">
        <h1 className="font-display text-2xl font-bold text-brand">Create Account</h1>
        <p className="mt-1 text-sm text-neutral-500">Track orders and checkout faster</p>
        <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label">Full Name *</label>
            <input className="input" required value={form.name} onChange={set("name")} />
          </div>
          <div>
            <label className="label">Email *</label>
            <input type="email" className="input" required value={form.email} onChange={set("email")} />
          </div>
          <div>
            <label className="label">Phone *</label>
            <input className="input" required value={form.phone} onChange={set("phone")} placeholder="01XXXXXXXXX" />
          </div>
          <div>
            <label className="label">Address</label>
            <input className="input" value={form.address} onChange={set("address")} />
          </div>
          <div>
            <label className="label">City</label>
            <input className="input" value={form.city} onChange={set("city")} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Password * (min 6 chars)</label>
            <input type="password" className="input" required minLength={6} value={form.password} onChange={set("password")} />
          </div>
          {error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-700 sm:col-span-2">{error}</div>}
          <button className="btn-primary sm:col-span-2 py-3" disabled={busy}>
            {busy ? "Creating…" : "Register"}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-neutral-500">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-brand hover:underline">Login</Link>
        </p>
      </div>
    </div>
  );
}
