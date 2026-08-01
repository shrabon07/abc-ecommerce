import secrets

from flask import Blueprint, g, jsonify, request

from .. import db
from ..auth_utils import require_any, require_customer
from ..config import API_PREFIX

bp = Blueprint("orders", __name__, url_prefix=API_PREFIX + "/orders")

PAYMENT_METHODS = {"cod", "bkash", "nagad", "cash"}


def generate_order_no():
    return "ORD-" + secrets.token_hex(3).upper()


def create_order(payload, source="web", with_details=False):
    """Create an order inside a transaction. Returns (order_dict, error)."""
    items = payload.get("items") or []
    if not items:
        return None, "No items in order"
    if not isinstance(items, list) or len(items) > 200:
        return None, "Invalid items"

    payment_method = payload.get("payment_method") or "cod"
    if payment_method not in PAYMENT_METHODS:
        return None, "Invalid payment method"
    if payment_method in ("bkash", "nagad") and not payload.get("txn_id"):
        return None, "Transaction ID is required for " + payment_method

    discount = max(0.0, float(payload.get("discount") or 0))
    cash_received = payload.get("cash_received")
    customer_name = (payload.get("name") or "").strip()
    customer_email = (payload.get("email") or "").strip().lower()
    customer_phone = (payload.get("phone") or "").strip()
    customer_address = (payload.get("address") or "").strip()

    customer_id = payload.get("customer_id")
    if not customer_id and customer_phone:
        row = db.query_one(
            "SELECT id FROM customers WHERE phone = %s", (customer_phone,)
        )
        if row:
            customer_id = row["id"]

    order_no = generate_order_no()

    tx = db.Transaction()
    with tx:
        tx.execute(
            "INSERT INTO orders (order_no, customer_id, name, email, phone, address, "
            "payment_method, txn_id, discount, cash_received, source, status, payment_status, "
            "note, created_at) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,NOW())",
            (
                order_no,
                customer_id,
                customer_name,
                customer_email,
                customer_phone,
                customer_address,
                payment_method,
                payload.get("txn_id"),
                discount,
                cash_received,
                source,
                "pending" if source == "web" else "completed",
                "paid" if payment_method == "cash" else "pending",
                payload.get("note"),
            ),
        )
        order_id = tx.query_one("SELECT LAST_INSERT_ID() AS id")["id"]

        subtotal = 0.0
        for it in items:
            product = tx.query_one(
                "SELECT id, name, price, cost_price, stock FROM products WHERE id = %s FOR UPDATE",
                (int(it.get("product_id")),),
            )
            if not product:
                return None, f"Product #{it.get('product_id')} not found"
            qty = int(it.get("qty"))
            if qty <= 0:
                return None, "Quantity must be positive"
            if product["stock"] < qty:
                return None, f"Insufficient stock for {product['name']} ({product['stock']} left)"
            line_total = round(float(product["price"]) * qty, 2)
            subtotal += line_total
            tx.execute(
                "INSERT INTO order_items (order_id, product_id, name, price, cost, qty, total) "
                "VALUES (%s,%s,%s,%s,%s,%s,%s)",
                (order_id, product["id"], product["name"], product["price"],
                 float(product["cost_price"] or 0), qty, line_total),
            )
            tx.execute("UPDATE products SET stock = stock - %s WHERE id = %s", (qty, product["id"]))
            tx.execute(
                "INSERT INTO stock_movements (product_id, type, qty, balance, order_id, note) "
                "SELECT %s, 'sale', %s, stock, %s, %s FROM products WHERE id = %s",
                (product["id"], -qty, order_id, f"Order {order_no}", product["id"]),
            )

        shipping = 0.0
        total = round(subtotal - discount + shipping, 2)
        tx.execute(
            "UPDATE orders SET subtotal=%s, shipping=%s, total=%s WHERE id=%s",
            (subtotal, shipping, total, order_id),
        )

        order = tx.query_one(
            "SELECT * FROM orders WHERE id = %s",
            (order_id,),
        )
        for k in ("subtotal", "shipping", "discount", "total", "cash_received"):
            if order.get(k) is not None:
                order[k] = float(order[k])
        order["created_at"] = str(order["created_at"])
        if with_details:
            items = tx.query(
                "SELECT id, product_id, name, price, cost, qty, total "
                "FROM order_items WHERE order_id = %s",
                (order_id,),
            )
            for it in items:
                it["price"] = float(it["price"])
                it["cost"] = float(it["cost"])
                it["total"] = float(it["total"])
                it["profit"] = round((it["price"] - it["cost"]) * it["qty"], 2)
            cost_sum = sum((it["cost"] or 0) * it["qty"] for it in items)
            order["profit"] = round(order["total"] - cost_sum, 2)
            order["items"] = items
        return order, None


@bp.route("/checkout", methods=["POST"])
def checkout():
    data = request.get_json(silent=True) or {}
    if not data.get("name") or not data.get("phone"):
        return jsonify({"error": "Name and phone are required"}), 400
    order, err = create_order(data, source="web")
    if err:
        return jsonify({"error": err}), 400
    return jsonify(order), 201


@bp.route("/my", methods=["GET"])
@require_customer
def my_orders():
    rows = db.query(
        "SELECT id, order_no, total, status, payment_status, created_at "
        "FROM orders WHERE customer_id = %s ORDER BY created_at DESC",
        (g.user["id"],),
    )
    for r in rows:
        r["total"] = float(r["total"])
        r["created_at"] = str(r["created_at"])
    return jsonify(rows)


@bp.route("/track", methods=["POST"])
def track():
    data = request.get_json(silent=True) or {}
    order_no = (data.get("order_no") or "").strip()
    email = (data.get("email") or "").strip().lower()
    if not order_no or not email:
        return jsonify({"error": "Order number and email are required"}), 400
    row = db.query_one(
        "SELECT id, order_no, total, status, payment_status, created_at "
        "FROM orders WHERE order_no = %s AND email = %s",
        (order_no, email),
    )
    if not row:
        return jsonify({"error": "Order not found"}), 404
    row["total"] = float(row["total"])
    row["created_at"] = str(row["created_at"])
    return jsonify(row)


@bp.route("/<int:order_id>", methods=["GET"])
@require_any
def order_detail(order_id):
    row = db.query_one("SELECT * FROM orders WHERE id = %s", (order_id,))
    if not row:
        return jsonify({"error": "Order not found"}), 404
    if g.user_role == "customer" and row["customer_id"] != g.user["id"]:
        return jsonify({"error": "Forbidden"}), 403
    items = db.query(
        "SELECT id, product_id, name, price, cost, qty, total FROM order_items WHERE order_id = %s",
        (order_id,),
    )
    is_admin = g.user_role == "admin"
    for it in items:
        it["price"] = float(it["price"])
        it["cost"] = float(it["cost"])
        it["total"] = float(it["total"])
        it["profit"] = round((it["price"] - it["cost"]) * it["qty"], 2)
        if not is_admin:
            it.pop("cost", None)
            it.pop("profit", None)
    for k in ("subtotal", "shipping", "discount", "total", "cash_received"):
        if row.get(k) is not None:
            row[k] = float(row[k])
    if is_admin:
        cost_sum = sum((i["cost"] or 0) * i["qty"] for i in items)
        row["profit"] = round(row["total"] - cost_sum, 2)
    row["created_at"] = str(row["created_at"])
    row["items"] = items
    return jsonify(row)
