# ABC Sourcing — E-commerce Store + POS

React (Vite) frontend + Python (Flask) backend + MySQL database, built for local
XAMPP development and BDIX shared hosting with cPanel.

## Features

**Customer store**
- Product catalog with categories/subcategories, search, sort, pagination
- Product detail pages with sale pricing and stock display
- Cart and checkout — Cash on Delivery, bKash (manual TXID), Nagad (manual TXID)
- Customer accounts (register/login), order history and order tracking by email

**Admin / POS**
- Point of Sale screen: barcode/SKU scanning, product grid, customer lookup,
  discount, cash/change calculation, bKash/Nagad/COD, printable receipt
- Dashboard: today/month sales, 7-day revenue chart, top products, recent orders
- Order management (status + payment status)
- Product CRUD with image upload, stock adjustments + movement log
- Customers, suppliers, employees, salaries, expenses

## Default logins

| Role | Email | Password |
|------|-------|----------|
| Admin (POS) | `admin@abcsourcingbd.com` | `admin123` |
| Demo customer | `demo@example.com` | `123456` |

## Local setup (XAMPP / MySQL)

1. Start XAMPP MySQL (port 3306).
2. Create and import the database:

   ```
   mysql -u root -e "CREATE DATABASE abcsourcing_pos CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci"
   mysql -u root abcsourcing_pos < database\schema.sql
   ```

3. Backend:

   ```
   cd backend
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r requirements.txt
   copy .env.example .env        # edit DB settings if needed
   python run.py                 # http://127.0.0.1:8000
   ```

4. Frontend (dev, with live reload at http://127.0.0.1:5173):

   ```
   cd frontend
   npm install
   npm run dev
   ```

Or simply double-click `run_dev.bat` (both servers) or `run_site.bat`
(single production-style server on port 8000).

## Deploying free for testing (no cPanel)

Two options — combine them or use either one:

### Option A — Instant public URL (tunnel)

Expose your currently-running local site without any hosting:

```
cloudflared tunnel --url http://127.0.0.1:8000
```

You get a random `https://…trycloudflare.com` URL instantly. No account, no
cost, works while your PC is on and the local server is running. Good for quick
tests/demos. The URL changes every restart.

### Option B — Real free hosting (Render + free MySQL)

**Stack:** [Render](https://render.com) free web service runs the Flask app and
serves the built frontend; [db4free.net](https://db4free.net) provides a free
MySQL database (testing-only, ~200 MB, deletes unused DBs after 30 days).

1. **GitHub repo** — push this project (root) to a GitHub repo. `render.yaml`
   is already included.

2. **Free MySQL at db4free.net**
   - Sign up (email + password). You get host `db4free.net`, port `3306`, a
     database named after your account and a phpMyAdmin URL.
   - In phpMyAdmin, select your database and Import → `database/schema.sql`
     (the `CREATE DATABASE` line is already commented out, so it imports into
     the existing DB).

3. **Deploy on Render**
   - New + → **Blueprint** → connect the GitHub repo.
   - It auto-reads `render.yaml`, builds the frontend (`npm run build`) and
     starts `gunicorn` in `backend/`.
   - Fill the secret env vars when prompted (or in Dashboard → Environment):
     - `DB_USER`, `DB_PASS` → your db4free credentials
     - `DB_NAME` → your db4free database name
     - `JWT_SECRET` → a long random string
   - Deploy. The app listens on `$PORT` (Render requirement) — `run.py` also
     reads `HOST` for local use.

4. **Limits of the free tier**
   - The service **sleeps after ~15 min idle** and cold-starts slowly (~1 min).
   - Uploaded product images are stored on an **ephemeral disk** — they are
     lost on redeploy. Re-upload after each deploy.
   - db4free is for testing only: no backups, possible data loss. Sign in
     regularly so your DB isn't deleted.

## Project structure

```
D:\abc\pos\
  backend\
    app\
      config.py          # DB / JWT settings (env overridable)
      db.py              # MySQL access + transactions
      security.py        # bcrypt + JWT
      auth_utils.py      # role decorators
      routers\
        auth.py          # admin login, customer register/login
        catalog.py       # categories, products, news
        orders.py        # checkout, my orders, tracking
        admin.py         # dashboard, POS sale, orders, products, stock
        admin_hr.py      # customers, suppliers, employees, salaries, expenses
        admin_upload.py  # image upload
    uploads\             # product images
    passenger_wsgi.py    # cPanel entry point
    run.py               # local dev entry point
  frontend\
    src\pages\shop\      # customer-facing pages
    src\pages\admin\     # admin/POS pages
    dist\                # built site (Flask serves this too)
  database\schema.sql    # full schema + seed data
```

## Deploying to cPanel (BDIX hosting)

The backend is a WSGI app so it works with cPanel's "Setup Python App"
(Passenger). The built frontend is served by the same Python app, so you only
need one URL.

1. **Upload** the project to your account, e.g. `/home/user/abc_pos`.
   Delete the local `.venv` folder and `frontend/node_modules` before uploading
   (cPanel creates its own virtualenv).

2. **Create the database** in cPanel → MySQL Databases:
   - Create DB `abcsourcing_pos` (you can choose any name) and a user with
     **ALL PRIVILEGES**.
   - Open phpMyAdmin, select the database, Import → `database/schema.sql`.

3. **Setup Python App** (cPanel → Setup Python App):
   - Python version 3.8+ (3.11 recommended)
   - App root: `/home/user/abc_pos/backend`
   - App startup file: `passenger_wsgi.py`
   - App URL: the **domain root or a subdomain** (e.g. `/` on `store.example.com`),
     so the `/api` prefix matches the frontend.
   - In "Environment variables" set:
     - `DB_HOST` (usually `localhost`), `DB_PORT` (`3306`),
       `DB_USER`, `DB_PASS`, `DB_NAME`
     - `JWT_SECRET` → a long random string
   - Save; cPanel runs `pip install` from `requirements.txt`.

4. **Rebuild the frontend for the server** (do this on your PC):

   ```
   cd frontend
   npm install
   npm run build
   ```

   Then upload the `frontend/dist` folder to the server so it lives at
   `/home/user/abc_pos/frontend/dist`. The backend serves it automatically.

5. **Uploads** — ensure `backend/uploads/` exists and is writable
   (used for product images).

6. Open your domain — the store loads at `/`, admin at `/admin/login`.

> Note: the frontend is built with absolute asset paths (`base: "/"`), so the
> Python app should be mounted at your domain root (or a subdomain) — exactly
> as configured above.
