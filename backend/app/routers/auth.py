import re

from flask import Blueprint, jsonify, request

from .. import db
from ..auth_utils import require_any
from ..config import API_PREFIX
from ..security import create_token, hash_password, verify_password

bp = Blueprint("auth", __name__, url_prefix=API_PREFIX + "/auth")

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _public_user(row):
    return {
        "id": row["id"],
        "name": row.get("name") or row.get("username"),
        "username": row.get("username"),
        "email": row["email"],
        "phone": row.get("phone"),
        "role": row.get("role"),
    }


@bp.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    role = data.get("role") or "customer"

    if role == "admin":
        row = db.query_one(
            "SELECT * FROM users WHERE email = %s OR username = %s", (email, email)
        )
        if not row:
            return jsonify({"error": "Invalid credentials"}), 401
        if not verify_password(password, row["password_hash"]):
            return jsonify({"error": "Invalid credentials"}), 401
        token = create_token({"uid": row["id"], "role": "admin"})
        user = _public_user(row)
    elif role == "customer":
        row = db.query_one("SELECT * FROM customers WHERE email = %s", (email,))
        if not row or not row["password_hash"]:
            return jsonify({"error": "Invalid credentials"}), 401
        if not verify_password(password, row["password_hash"]):
            return jsonify({"error": "Invalid credentials"}), 401
        token = create_token({"uid": row["id"], "role": "customer"})
        user = _public_user(row)
    else:
        return jsonify({"error": "Invalid role"}), 400

    return jsonify({"token": token, "user": user})


@bp.route("/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    phone = (data.get("phone") or "").strip()
    password = data.get("password") or ""
    address = (data.get("address") or "").strip()
    city = (data.get("city") or "").strip()

    if not name or not email or not password:
        return jsonify({"error": "Name, email and password are required"}), 400
    if not EMAIL_RE.match(email):
        return jsonify({"error": "Invalid email address"}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400
    if db.query_one("SELECT id FROM customers WHERE email = %s", (email,)):
        return jsonify({"error": "Email already registered"}), 409

    rowid = db.execute(
        "INSERT INTO customers (name, email, phone, password_hash, address, city, created_at) "
        "VALUES (%s, %s, %s, %s, %s, %s, NOW())",
        (name, email, phone, hash_password(password), address, city),
    )["lastrowid"]
    token = create_token({"uid": rowid, "role": "customer"})
    user = {"id": rowid, "name": name, "email": email, "phone": phone, "role": "customer"}
    return jsonify({"token": token, "user": user}), 201


@bp.route("/me", methods=["GET"])
@require_any
def me():
    return jsonify({"user": g.user, "role": g.user_role})
