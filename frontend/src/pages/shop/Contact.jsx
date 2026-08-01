export default function Contact() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="font-display text-3xl font-bold text-brand">Contact Us</h1>
      <p className="mt-2 text-sm text-neutral-500">
        Reach out for orders, exchange or wholesale inquiries.
      </p>
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <div className="card p-6 text-center">
          <div className="text-2xl">📧</div>
          <h3 className="mt-2 font-bold text-brand">Email</h3>
          <p className="mt-1 text-sm text-neutral-600">info@abcsourcingbd.com</p>
        </div>
        <div className="card p-6 text-center">
          <div className="text-2xl">📞</div>
          <h3 className="mt-2 font-bold text-brand">Phone</h3>
          <p className="mt-1 text-sm text-neutral-600">+880-1811-015451</p>
          <p className="text-sm text-neutral-600">+880-1805-077080</p>
        </div>
        <div className="card p-6 text-center">
          <div className="text-2xl">🕐</div>
          <h3 className="mt-2 font-bold text-brand">Hours</h3>
          <p className="mt-1 text-sm text-neutral-600">Sat – Thu: 10 AM – 9 PM</p>
        </div>
      </div>
    </div>
  );
}
