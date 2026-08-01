import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { api } from "../api";
import { useCart } from "../store/cart";
import { useAuth } from "../store/auth";

function NavLinkItem({ to, children, onClick }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        `px-3 py-2 text-sm font-medium transition-colors ${
          isActive ? "text-gold" : "text-cream/85 hover:text-gold"
        }`
      }
    >
      {children}
    </NavLink>
  );
}

export default function Navbar() {
  const [cats, setCats] = useState([]);
  const [open, setOpen] = useState(false);
  const [catMenu, setCatMenu] = useState(false);
  const { count } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/categories").then((r) => setCats(r.data)).catch(() => {});
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 bg-brand-darker shadow-lg">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="flex items-center gap-3">
          <img
            src="/api/uploads/logo.jpg"
            alt="ABC Sourcing"
            className="h-10 w-10 rounded-full object-cover ring-2 ring-gold"
          />
          <div className="leading-tight">
            <div className="font-display text-lg font-bold text-gold">
              ABC SOURCING
            </div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-cream/60">
              Fashion Store
            </div>
          </div>
        </Link>

        <nav className="hidden items-center md:flex">
          <NavLinkItem to="/">Home</NavLinkItem>
          <NavLinkItem to="/shop">Shop</NavLinkItem>
          <div
            className="relative"
            onMouseEnter={() => setCatMenu(true)}
            onMouseLeave={() => setCatMenu(false)}
          >
            <button className="px-3 py-2 text-sm font-medium text-cream/85 hover:text-gold">
              Categories
            </button>
            {catMenu && (
              <div className="absolute left-0 top-full w-56 rounded-md border border-neutral-200 bg-white py-1 shadow-xl">
                {cats.map((c) => (
                  <Link
                    key={c.id}
                    to={`/shop?category_id=${c.id}`}
                    className="block px-4 py-2 text-sm text-neutral-700 hover:bg-cream"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
          <NavLinkItem to="/news">News</NavLinkItem>
          <NavLinkItem to="/contact">Contact</NavLinkItem>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/cart"
            className="relative rounded-md bg-gold px-3 py-2 text-sm font-bold text-brand-darker hover:bg-gold-light"
          >
            🛒 Cart
            {count > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>
          {user ? (
            <div className="hidden items-center gap-2 md:flex">
              {user.role === "admin" ? (
                <Link to="/admin" className="btn-gold text-xs">
                  Admin
                </Link>
              ) : (
                <Link to="/orders" className="btn-outline text-xs">
                  My Orders
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="btn-ghost text-cream text-xs hover:text-gold"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn-outline hidden md:inline-flex">
              Login
            </Link>
          )}
          <button
            className="rounded p-2 text-gold md:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {open && (
        <nav className="flex flex-col gap-1 px-4 pb-3 md:hidden">
          <NavLinkItem to="/" onClick={() => setOpen(false)}>Home</NavLinkItem>
          <NavLinkItem to="/shop" onClick={() => setOpen(false)}>Shop</NavLinkItem>
          {cats.map((c) => (
            <NavLinkItem
              key={c.id}
              to={`/shop?category_id=${c.id}`}
              onClick={() => setOpen(false)}
            >
              {c.name}
            </NavLinkItem>
          ))}
          <NavLinkItem to="/news" onClick={() => setOpen(false)}>News</NavLinkItem>
          <NavLinkItem to="/contact" onClick={() => setOpen(false)}>Contact</NavLinkItem>
          {user && (
            user.role === "admin" ? (
              <NavLinkItem to="/admin" onClick={() => setOpen(false)}>Admin Panel</NavLinkItem>
            ) : (
              <NavLinkItem to="/orders" onClick={() => setOpen(false)}>My Orders</NavLinkItem>
            )
          )}
          {user ? (
            <button onClick={() => { setOpen(false); handleLogout(); }} className="px-3 py-2 text-left text-sm text-cream/85">
              Logout ({user.name})
            </button>
          ) : (
            <NavLinkItem to="/login" onClick={() => setOpen(false)}>Login</NavLinkItem>
          )}
        </nav>
      )}
    </header>
  );
}
