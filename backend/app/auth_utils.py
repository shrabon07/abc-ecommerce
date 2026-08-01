import os
from functools import wraps

from flask import g, jsonify, request

from . import db
from .security import decode_token


def _auth_error():
    return jsonify({"error": "Unauthorized"}), 401


def _bearer_token():
    auth = request.headers.get("Authorization", "")
    if auth.startswith("Bearer "):
        return auth[7:]
    return None


def _load_user(token):
    payload = decode_token(token)
    if payload.get("role") == "admin":
        row = db.query_one(
            "SELECT id, username, name, email, role FROM users WHERE id = %s",
            (payload["uid"],),
        )
        if row:
            g.user = row
            g.user_role = "admin"
            return row
    elif payload.get("role") == "customer":
        row = db.query_one(
            "SELECT id, name, email, phone, address, city FROM customers WHERE id = %s",
            (payload["uid"],),
        )
        if row:
            g.user = row
            g.user_role = "customer"
            return row
    return None


def require_admin(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        token = _bearer_token()
        if not token:
            return _auth_error()
        try:
            user = _load_user(token)
        except Exception:
            return _auth_error()
        if not user or getattr(g, "user_role", None) != "admin":
            return _auth_error()
        return f(*args, **kwargs)

    return wrapper


def require_customer(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        token = _bearer_token()
        if not token:
            return _auth_error()
        try:
            user = _load_user(token)
        except Exception:
            return _auth_error()
        if not user or getattr(g, "user_role", None) != "customer":
            return _auth_error()
        return f(*args, **kwargs)

    return wrapper


def require_any(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        token = _bearer_token()
        if not token:
            return _auth_error()
        try:
            user = _load_user(token)
        except Exception:
            return _auth_error()
        if not user:
            return _auth_error()
        return f(*args, **kwargs)

    return wrapper
