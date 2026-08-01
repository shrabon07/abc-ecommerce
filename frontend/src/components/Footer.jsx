import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="mt-16 bg-brand-darker text-cream/80">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="font-display text-lg font-bold text-gold">ABC SOURCING</div>
          <p className="mt-2 text-sm">
            Premium fashion for men, women and kids. Order online with cash on
            delivery anywhere in Bangladesh.
          </p>
        </div>
        <div>
          <h4 className="mb-2 text-sm font-bold text-gold">Quick Links</h4>
          <ul className="space-y-1 text-sm">
            <li><Link to="/shop" className="hover:text-gold">Shop</Link></li>
            <li><Link to="/news" className="hover:text-gold">News</Link></li>
            <li><Link to="/track" className="hover:text-gold">Track Order</Link></li>
            <li><Link to="/admin/login" className="hover:text-gold">Staff Login</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-2 text-sm font-bold text-gold">Contact</h4>
          <ul className="space-y-1 text-sm">
            <li>info@abcsourcingbd.com</li>
            <li>+880-1811-015451</li>
            <li>+880-1805-077080</li>
          </ul>
        </div>
        <div>
          <h4 className="mb-2 text-sm font-bold text-gold">Payment</h4>
          <ul className="space-y-1 text-sm">
            <li>Cash on Delivery</li>
            <li>bKash / Nagad (manual)</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-cream/10 py-4 text-center text-xs text-cream/50">
        © {new Date().getFullYear()} Nahidul Islam. All rights reserved.
      </div>
    </footer>
  );
}
