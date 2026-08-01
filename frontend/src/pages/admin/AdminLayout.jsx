import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../store/auth";

const LINKS = [
  { to: "/admin", end: true, label: "Dashboard", icon: "▦" },
  { to: "/admin/pos", label: "POS / Counter", icon: "🛒" },
  { to: "/admin/orders", label: "Orders", icon: "📦" },
  { to: "/admin/products", label: "Products", icon: "👕" },
  { to: "/admin/stock", label: "Stock", icon: "📊" },
  { to: "/admin/customers", label: "Customers", icon: "👥" },
  { to: "/admin/suppliers", label: "Suppliers", icon: "🚚" },
  { to: "/admin/employees", label: "Employees", icon: "🧑‍💼" },
  { to: "/admin/salaries", label: "Salaries", icon: "💰" },
  { to: "/admin/expenses", label: "Expenses", icon: "💸" },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [drawer, setDrawer] = useState(false);

  const close = () => setDrawer(false);

  const sidebar = (
    <>
      <div className="flex items-center gap-2 border-b border-cream/10 px-4 py-4">
        <img src="/api/uploads/logo.jpg" alt="" className="h-9 w-9 rounded-full object-cover ring-1 ring-gold" />
        <div>
          <div className="font-display text-sm font-bold text-gold">ABC POS</div>
          <div className="text-[10px] text-cream/50">Admin Panel</div>
        </div>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
        {LINKS.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            onClick={close}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition ${
                isActive ? "bg-gold text-brand-darker" : "text-cream/80 hover:bg-brand"
              }`
            }
          >
            <span>{l.icon}</span>
            {l.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-cream/10 p-4">
        <div className="mb-2 text-xs text-cream/60">
          {user?.name}
          <br />
          <span className="text-cream/40">{user?.email}</span>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { close(); navigate("/"); }} className="btn-ghost flex-1 bg-brand px-2 py-1.5 text-xs text-cream hover:text-gold">
            Store
          </button>
          <button
            onClick={() => { logout(); navigate("/admin/login"); }}
            className="flex-1 rounded bg-red-700 px-2 py-1.5 text-xs font-semibold text-white hover:bg-red-800"
          >
            Logout
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-neutral-100">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-56 flex-col bg-brand-darker text-cream/80 md:flex">
        {sidebar}
      </aside>

      {drawer && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={close} />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-brand-darker text-cream/80 shadow-2xl">
            {sidebar}
          </aside>
        </div>
      )}

      <main className="ml-0 p-4 md:ml-56 md:p-6">
        <div className="mb-4 flex items-center gap-3 md:hidden">
          <button
            onClick={() => setDrawer(true)}
            aria-label="Open menu"
            className="rounded-md bg-brand px-3 py-2 text-lg text-cream"
          >
            ☰
          </button>
          <div className="font-display text-lg font-bold text-brand">ABC POS</div>
        </div>
        <Outlet />
      </main>
    </div>
  );
}
