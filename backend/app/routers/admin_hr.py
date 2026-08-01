from flask import Blueprint, jsonify, request

from .. import db
from ..auth_utils import require_admin
from ..config import API_PREFIX

bp = Blueprint("admin_hr", __name__, url_prefix=API_PREFIX + "/admin")


@bp.get("/customers")
@require_admin
def list_customers():
    search = (request.args.get("search") or "").strip()
    if search:
        like = f"%{search}%"
        rows = db.query(
            "SELECT id, name, email, phone, address, city, created_at FROM customers "
            "WHERE name LIKE %s OR email LIKE %s OR phone LIKE %s ORDER BY name",
            (like, like, like),
        )
    else:
        rows = db.query(
            "SELECT id, name, email, phone, address, city, created_at FROM customers ORDER BY name"
        )
    for r in rows:
        r["created_at"] = str(r["created_at"])
    return jsonify(rows)


@bp.post("/customers")
@require_admin
def create_customer():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    if not name:
        return jsonify({"error": "Name is required"}), 400
    email = (data.get("email") or "").strip().lower() or None
    if db.query_one("SELECT id FROM customers WHERE email = %s", (email,)):
        return jsonify({"error": "Email already exists"}), 409
    rowid = db.execute(
        "INSERT INTO customers (name, email, phone, password_hash, address, city, created_at) "
        "VALUES (%s,%s,%s,%s,%s,%s,NOW())",
        (name, email, data.get("phone"), None, data.get("address"), data.get("city")),
    )["lastrowid"]
    return jsonify({"id": rowid, "ok": True}), 201


@bp.put("/customers/<int:customer_id>")
@require_admin
def update_customer(customer_id):
    data = request.get_json(silent=True) or {}
    row = db.query_one("SELECT * FROM customers WHERE id = %s", (customer_id,))
    if not row:
        return jsonify({"error": "Customer not found"}), 404
    db.execute(
        "UPDATE customers SET name=%s, email=%s, phone=%s, address=%s, city=%s WHERE id=%s",
        (
            data.get("name", row["name"]),
            data.get("email", row["email"]),
            data.get("phone", row["phone"]),
            data.get("address", row["address"]),
            data.get("city", row["city"]),
            customer_id,
        ),
    )
    return jsonify({"ok": True})


@bp.delete("/customers/<int:customer_id>")
@require_admin
def delete_customer(customer_id):
    db.execute("DELETE FROM customers WHERE id = %s", (customer_id,))
    return jsonify({"ok": True})


def _crud(table, fields, order="name"):
    ep = f"hr_{table}"

    @bp.get(f"/{table}", endpoint=f"{ep}_list")
    @require_admin
    def list_rows():
        return jsonify(db.query(f"SELECT * FROM {table} ORDER BY {order}"))

    @bp.post(f"/{table}", endpoint=f"{ep}_create")
    @require_admin
    def create_row():
        data = request.get_json(silent=True) or {}
        cols = [f for f in fields if f in data]
        if not cols:
            return jsonify({"error": "No fields provided"}), 400
        placeholders = ", ".join(["%s"] * len(cols))
        rowid = db.execute(
            f"INSERT INTO {table} ({', '.join(cols)}) VALUES ({placeholders})",
            [data[c] for c in cols],
        )["lastrowid"]
        return jsonify({"id": rowid, "ok": True}), 201

    @bp.put(f"/{table}/<int:row_id>", endpoint=f"{ep}_update")
    @require_admin
    def update_row(row_id):
        data = request.get_json(silent=True) or {}
        if not db.query_one(f"SELECT id FROM {table} WHERE id = %s", (row_id,)):
            return jsonify({"error": "Not found"}), 404
        cols = [f for f in fields if f in data]
        if cols:
            sets = ", ".join([f"{c} = %s" for c in cols])
            db.execute(f"UPDATE {table} SET {sets} WHERE id = %s", [data[c] for c in cols] + [row_id])
        return jsonify({"ok": True})

    @bp.delete(f"/{table}/<int:row_id>", endpoint=f"{ep}_delete")
    @require_admin
    def delete_row(row_id):
        db.execute(f"DELETE FROM {table} WHERE id = %s", (row_id,))
        return jsonify({"ok": True})


_crud("suppliers", ["name", "contact_person", "phone", "email", "address", "balance"])
_crud("employees", ["name", "phone", "email", "position", "salary", "joined_at", "status"])
_crud("salaries", ["employee_id", "month", "amount", "status", "paid_at", "note"], order="month DESC, id DESC")
_crud("expenses", ["title", "category", "amount", "paid_at", "note"], order="id DESC")
