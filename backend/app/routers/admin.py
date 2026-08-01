import datetime

from flask import Blueprint, jsonify, request

from .. import db
from ..auth_utils import require_admin
from ..config import API_PREFIX
from .catalog import image_url, product_dict
from .orders import create_order

bp = Blueprint("admin", __name__, url_prefix=API_PREFIX + "/admin")


def _parse_float(value, default=0.0):
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


@bp.get("/dashboard")
@require_admin
def dashboard():
    today = datetime.date.today().isoformat()
    month = today[:7] + "-01"
    next_day = (datetime.date.today() + datetime.timedelta(days=1)).isoformat()

    def _sum(q, p=()):
        r = db.query_one(q, p)
        return float(r["s"] or 0) if r else 0

    def _profit(q, p=()):
        r = db.query_one(q, p)
        return float(r["p"] or 0) if r else 0

    today_sales = _sum(
        "SELECT SUM(total) AS s FROM orders WHERE status <> 'cancelled' "
        "AND created_at >= %s AND created_at < %s",
        (today, next_day),
    )
    month_sales = _sum(
        "SELECT SUM(total) AS s FROM orders WHERE status <> 'cancelled' "
        "AND created_at >= %s",
        (month,),
    )
    today_profit = _profit(
        "SELECT SUM(oi.total - oi.cost * oi.qty) AS p FROM order_items oi "
        "JOIN orders o ON o.id = oi.order_id WHERE o.status <> 'cancelled' "
        "AND o.created_at >= %s AND o.created_at < %s",
        (today, next_day),
    )
    month_profit = _profit(
        "SELECT SUM(oi.total - oi.cost * oi.qty) AS p FROM order_items oi "
        "JOIN orders o ON o.id = oi.order_id WHERE o.status <> 'cancelled' "
        "AND o.created_at >= %s",
        (month,),
    )
    total_profit = _profit(
        "SELECT SUM(oi.total - oi.cost * oi.qty) AS p FROM order_items oi "
        "JOIN orders o ON o.id = oi.order_id WHERE o.status <> 'cancelled'"
    )
    orders_today = db.query_one(
        "SELECT COUNT(*) AS n FROM orders WHERE created_at >= %s AND created_at < %s",
        (today, next_day),
    )["n"]
    total_orders = db.query_one("SELECT COUNT(*) AS n FROM orders")["n"]
    total_customers = db.query_one("SELECT COUNT(*) AS n FROM customers")["n"]
    total_products = db.query_one("SELECT COUNT(*) AS n FROM products")["n"]
    low_stock = db.query_one("SELECT COUNT(*) AS n FROM products WHERE stock <= 5")["n"]
    pending_orders = db.query_one(
        "SELECT COUNT(*) AS n FROM orders WHERE payment_status = 'pending'"
    )["n"]

    days = []
    for i in range(6, -1, -1):
        d = datetime.date.today() - datetime.timedelta(days=i)
        days.append(d.isoformat())
    sales_rows = db.query(
        "SELECT DATE(o.created_at) AS d, SUM(o.total) AS s, "
        "SUM(oi.total - oi.cost * oi.qty) AS p "
        "FROM orders o JOIN order_items oi ON oi.order_id = o.id "
        "WHERE o.status <> 'cancelled' AND o.created_at >= %s "
        "GROUP BY DATE(o.created_at)",
        (days[0],),
    )
    by_day = {str(r["d"]): {"total": float(r["s"] or 0), "profit": float(r["p"] or 0)} for r in sales_rows}
    revenue_7d = [
        {"date": d, "total": by_day.get(d, {}).get("total", 0.0), "profit": by_day.get(d, {}).get("profit", 0.0)}
        for d in days
    ]

    top_products = db.query(
        """SELECT p.id, p.name, SUM(oi.qty) AS qty, SUM(oi.total) AS revenue,
                  SUM(oi.total - oi.cost * oi.qty) AS profit
           FROM order_items oi JOIN products p ON p.id = oi.product_id
           JOIN orders o ON o.id = oi.order_id AND o.status <> 'cancelled'
           GROUP BY p.id, p.name ORDER BY qty DESC LIMIT 5"""
    )
    for r in top_products:
        r["qty"] = int(r["qty"])
        r["revenue"] = float(r["revenue"])
        r["profit"] = float(r["profit"])

    recent_orders = db.query(
        "SELECT id, order_no, name, total, status, payment_status, source, created_at "
        "FROM orders ORDER BY created_at DESC LIMIT 8"
    )
    for r in recent_orders:
        r["total"] = float(r["total"])
        r["created_at"] = str(r["created_at"])

    return jsonify(
        {
            "today_sales": today_sales,
            "month_sales": month_sales,
            "today_profit": today_profit,
            "month_profit": month_profit,
            "total_profit": total_profit,
            "orders_today": orders_today,
            "total_orders": total_orders,
            "total_customers": total_customers,
            "total_products": total_products,
            "low_stock": low_stock,
            "pending_orders": pending_orders,
            "revenue_7d": revenue_7d,
            "top_products": top_products,
            "recent_orders": recent_orders,
        }
    )


@bp.post("/pos/sale")
@require_admin
def pos_sale():
    data = request.get_json(silent=True) or {}
    order, err = create_order(data, source="pos", with_details=True)
    if err:
        return jsonify({"error": err}), 400
    change = None
    if order.get("cash_received") is not None:
        change = round(order["cash_received"] - order["total"], 2)
    return jsonify({"order": order, "change": change}), 201


@bp.get("/orders")
@require_admin
def list_orders():
    search = (request.args.get("search") or "").strip()
    status = request.args.get("status")
    page = max(int(request.args.get("page", 1)), 1)
    per_page = min(max(int(request.args.get("per_page", 20)), 1), 200)

    where = ["1=1"]
    params = []
    if search:
        where.append(
            "(order_no LIKE %s OR name LIKE %s OR phone LIKE %s OR email LIKE %s)"
        )
        like = f"%{search}%"
        params += [like, like, like, like]
    if status:
        where.append("status = %s")
        params.append(status)

    where_sql = " AND ".join(where)
    total = db.query_one(
        f"SELECT COUNT(*) AS n FROM orders WHERE {where_sql}", params
    )["n"]
    offset = (page - 1) * per_page
    rows = db.query(
        f"""SELECT id, order_no, name, phone, total, discount, payment_method,
                   status, payment_status, source, created_at
            FROM orders WHERE {where_sql}
            ORDER BY created_at DESC LIMIT %s OFFSET %s""",
        params + [per_page, offset],
    )
    for r in rows:
        r["total"] = float(r["total"])
        r["created_at"] = str(r["created_at"])
    return jsonify(
        {"items": rows, "total": total, "page": page, "pages": max(1, -(-total // per_page))}
    )


@bp.get("/orders/<int:order_id>")
@require_admin
def get_order(order_id):
    row = db.query_one("SELECT * FROM orders WHERE id = %s", (order_id,))
    if not row:
        return jsonify({"error": "Order not found"}), 404
    items = db.query(
        "SELECT id, product_id, name, price, cost, qty, total FROM order_items WHERE order_id = %s",
        (order_id,),
    )
    for it in items:
        it["price"] = float(it["price"])
        it["cost"] = float(it["cost"])
        it["total"] = float(it["total"])
        it["profit"] = round((it["price"] - it["cost"]) * it["qty"], 2)
    for k in ("subtotal", "shipping", "discount", "total", "cash_received"):
        if row.get(k) is not None:
            row[k] = float(row[k])
    row["profit"] = round(row["total"] - sum(it["cost"] * it["qty"] for it in items), 2)
    row["created_at"] = str(row["created_at"])
    row["items"] = items
    return jsonify(row)


@bp.put("/orders/<int:order_id>")
@require_admin
def update_order(order_id):
    data = request.get_json(silent=True) or {}
    if "status" not in data and "payment_status" not in data:
        return jsonify({"error": "Nothing to update"}), 400
    sets = []
    params = []
    if "status" in data:
        sets.append("status = %s")
        params.append(data["status"])
    if "payment_status" in data:
        sets.append("payment_status = %s")
        params.append(data["payment_status"])
    params.append(order_id)
    db.execute(f"UPDATE orders SET {', '.join(sets)} WHERE id = %s", params)
    return jsonify({"ok": True})


@bp.get("/products")
@require_admin
def list_products():
    q = (request.args.get("q") or "").strip()
    status = request.args.get("status")
    page = max(int(request.args.get("page", 1)), 1)
    per_page = min(max(int(request.args.get("per_page", 20)), 1), 200)

    where = ["1=1"]
    params = []
    if q:
        where.append("(p.name LIKE %s OR p.sku LIKE %s OR p.barcode LIKE %s)")
        like = f"%{q}%"
        params += [like, like, like]
    if status:
        where.append("p.status = %s")
        params.append(status)
    where_sql = " AND ".join(where)

    total = db.query_one(
        f"SELECT COUNT(*) AS n FROM products p WHERE {where_sql}", params
    )["n"]
    offset = (page - 1) * per_page
    rows = db.query(
        f"""SELECT p.*, c.name AS category_name, sc.name AS subcategory_name
            FROM products p
            LEFT JOIN categories c ON c.id = p.category_id
            LEFT JOIN subcategories sc ON sc.id = p.subcategory_id
            WHERE {where_sql} ORDER BY p.id DESC LIMIT %s OFFSET %s""",
        params + [per_page, offset],
    )
    return jsonify(
        {
            "items": [product_dict(r) for r in rows],
            "total": total,
            "page": page,
            "pages": max(1, -(-total // per_page)),
        }
    )


@bp.post("/products")
@require_admin
def create_product():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    if not name:
        return jsonify({"error": "Product name is required"}), 400
    rowid = db.execute(
        """INSERT INTO products (name, sku, barcode, category_id, subcategory_id,
           price, sale_price, cost_price, stock, unit, description, image, featured, status)
           VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)""",
        (
            name,
            data.get("sku") or None,
            data.get("barcode") or None,
            data.get("category_id") or None,
            data.get("subcategory_id") or None,
            _parse_float(data.get("price")),
            _parse_float(data.get("sale_price"), None) or None,
            _parse_float(data.get("cost_price")),
            int(data.get("stock") or 0),
            data.get("unit") or "pcs",
            data.get("description") or "",
            data.get("image") or None,
            1 if data.get("featured") else 0,
            data.get("status") or "active",
        ),
    )
    return jsonify({"id": rowid, "ok": True}), 201


@bp.put("/products/<int:product_id>")
@require_admin
def update_product(product_id):
    data = request.get_json(silent=True) or {}
    row = db.query_one("SELECT * FROM products WHERE id = %s", (product_id,))
    if not row:
        return jsonify({"error": "Product not found"}), 404
    db.execute(
        """UPDATE products SET name=%s, sku=%s, barcode=%s, category_id=%s,
           subcategory_id=%s, price=%s, sale_price=%s, cost_price=%s, unit=%s,
           description=%s, image=%s, featured=%s, status=%s WHERE id=%s""",
        (
            data.get("name", row["name"]),
            data.get("sku", row["sku"]),
            data.get("barcode", row["barcode"]),
            data.get("category_id", row["category_id"]),
            data.get("subcategory_id", row["subcategory_id"]),
            _parse_float(data.get("price", row["price"])),
            data.get("sale_price", row["sale_price"]),
            _parse_float(data.get("cost_price", row["cost_price"])),
            data.get("unit", row["unit"]) or "pcs",
            data.get("description", row["description"]) or "",
            data.get("image", row["image"]),
            1 if data.get("featured", row["featured"]) else 0,
            data.get("status", row["status"]),
            product_id,
        ),
    )
    return jsonify({"ok": True})


@bp.delete("/products/<int:product_id>")
@require_admin
def delete_product(product_id):
    db.execute("DELETE FROM products WHERE id = %s", (product_id,))
    return jsonify({"ok": True})


@bp.put("/products/<int:product_id>/stock")
@require_admin
def adjust_stock(product_id):
    data = request.get_json(silent=True) or {}
    try:
        delta = int(data.get("delta"))
    except (TypeError, ValueError):
        return jsonify({"error": "delta must be an integer"}), 400
    if delta == 0:
        return jsonify({"error": "delta cannot be zero"}), 400
    product = db.query_one("SELECT * FROM products WHERE id = %s", (product_id,))
    if not product:
        return jsonify({"error": "Product not found"}), 404
    new_stock = int(product["stock"]) + delta
    if new_stock < 0:
        return jsonify({"error": "Stock cannot go below zero"}), 400
    tx = db.Transaction()
    with tx:
        tx.execute("UPDATE products SET stock = %s WHERE id = %s", (new_stock, product_id))
        tx.execute(
            "INSERT INTO stock_movements (product_id, type, qty, balance, order_id, note) "
            "VALUES (%s, %s, %s, %s, NULL, %s)",
            (product_id, data.get("type") or "adjust", delta, new_stock, data.get("note") or ""),
        )
    return jsonify({"ok": True, "stock": new_stock})


@bp.get("/stock/movements")
@require_admin
def stock_movements():
    product_id = request.args.get("product_id")
    limit = min(max(int(request.args.get("limit", 100)), 1), 500)
    if product_id:
        rows = db.query(
            "SELECT * FROM stock_movements WHERE product_id = %s ORDER BY id DESC LIMIT %s",
            (product_id, limit),
        )
    else:
        rows = db.query(
            "SELECT * FROM stock_movements ORDER BY id DESC LIMIT %s", (limit,)
        )
    for r in rows:
        r["qty"] = int(r["qty"])
        r["balance"] = int(r["balance"])
        r["created_at"] = str(r["created_at"])
    return jsonify(rows)


@bp.get("/lookup")
@require_admin
def lookup_data():
    categories = db.query("SELECT * FROM categories ORDER BY sort_order, name")
    subs = db.query("SELECT * FROM subcategories ORDER BY name")
    return jsonify(
        {
            "categories": categories,
            "subcategories": subs,
            "customers": db.query(
                "SELECT id, name, email, phone, address, city FROM customers ORDER BY name"
            ),
        }
    )
