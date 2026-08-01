from flask import Blueprint, jsonify, request

from .. import db
from ..config import API_PREFIX, UPLOAD_URL

bp = Blueprint("catalog", __name__, url_prefix=API_PREFIX)

PLACEHOLDER = "uploads/placeholder.svg"


def image_url(path):
    if not path:
        return PLACEHOLDER
    path = str(path)
    if path.startswith("http://") or path.startswith("https://"):
        return path
    if path.startswith("uploads/"):
        return UPLOAD_URL + "/" + path[len("uploads/") :]
    if path.startswith("/"):
        return path
    return PLACEHOLDER


def product_dict(row):
    return {
        "id": row["id"],
        "name": row["name"],
        "slug": row.get("slug"),
        "price": float(row["price"] or 0),
        "sale_price": float(row["sale_price"]) if row.get("sale_price") else None,
        "cost_price": float(row.get("cost_price") or 0),
        "stock": row.get("stock") or 0,
        "barcode": row.get("barcode"),
        "sku": row.get("sku"),
        "unit": row.get("unit"),
        "category_id": row.get("category_id"),
        "category": row.get("category_name"),
        "subcategory_id": row.get("subcategory_id"),
        "subcategory": row.get("subcategory_name"),
        "description": row.get("description"),
        "image": image_url(row.get("image")),
        "featured": bool(row.get("featured")),
        "status": row.get("status") or "active",
        "created_at": str(row.get("created_at")) if row.get("created_at") else None,
    }


def _page_params():
    page = max(int(request.args.get("page", 1)), 1)
    per_page = min(max(int(request.args.get("per_page", 12)), 1), 100)
    return page, per_page


@bp.route("/categories")
def categories():
    cats = db.query("SELECT * FROM categories ORDER BY sort_order, name")
    subs = db.query("SELECT * FROM subcategories ORDER BY name")
    by_cat = {}
    for s in subs:
        by_cat.setdefault(s["category_id"], []).append(
            {"id": s["id"], "name": s["name"]}
        )
    return jsonify(
        [
            {
                "id": c["id"],
                "name": c["name"],
                "slug": c.get("slug"),
                "image": image_url(c.get("image")),
                "subcategories": by_cat.get(c["id"], []),
            }
            for c in cats
        ]
    )


@bp.route("/products")
def products():
    q = (request.args.get("q") or "").strip()
    category_id = request.args.get("category_id")
    subcategory_id = request.args.get("subcategory_id")
    sort = request.args.get("sort", "new")
    page, per_page = _page_params()

    where = ["p.status = 'active'"]
    params = []
    if request.args.get("featured") == "1":
        where.append("p.featured = 1")
    if q:
        where.append("(p.name LIKE %s OR p.sku LIKE %s OR p.barcode LIKE %s)")
        like = f"%{q}%"
        params += [like, like, like]
    if category_id:
        where.append("p.category_id = %s")
        params.append(category_id)
    if subcategory_id:
        where.append("p.subcategory_id = %s")
        params.append(subcategory_id)

    where_sql = " AND ".join(where)
    total = db.query_one(
        f"SELECT COUNT(*) AS n FROM products p WHERE {where_sql}", params
    )["n"]

    order_map = {
        "new": "p.created_at DESC, p.id DESC",
        "price_asc": "p.price ASC",
        "price_desc": "p.price DESC",
        "name": "p.name ASC",
        "popular": "p.id DESC",
    }
    order_sql = order_map.get(sort, order_map["new"])
    offset = (page - 1) * per_page

    rows = db.query(
        f"""SELECT p.*, c.name AS category_name, sc.name AS subcategory_name
            FROM products p
            LEFT JOIN categories c ON c.id = p.category_id
            LEFT JOIN subcategories sc ON sc.id = p.subcategory_id
            WHERE {where_sql}
            ORDER BY {order_sql} LIMIT %s OFFSET %s""",
        params + [per_page, offset],
    )
    return jsonify(
        {
            "items": [product_dict(r) for r in rows],
            "total": total,
            "page": page,
            "per_page": per_page,
            "pages": max(1, -(-total // per_page)),
        }
    )


@bp.route("/products/<int:product_id>")
def product_detail(product_id):
    row = db.query_one(
        """SELECT p.*, c.name AS category_name, sc.name AS subcategory_name
           FROM products p
           LEFT JOIN categories c ON c.id = p.category_id
           LEFT JOIN subcategories sc ON sc.id = p.subcategory_id
           WHERE p.id = %s AND p.status = 'active'""",
        (product_id,),
    )
    if not row:
        return jsonify({"error": "Product not found"}), 404
    return jsonify(product_dict(row))


@bp.route("/news")
def news_list():
    rows = db.query(
        "SELECT id, title, slug, excerpt, image, published_at FROM news "
        "WHERE status='published' ORDER BY published_at DESC LIMIT 50"
    )
    for r in rows:
        r["image"] = image_url(r["image"])
        r["published_at"] = str(r["published_at"])
    return jsonify(rows)


@bp.route("/news/<int:news_id>")
def news_detail(news_id):
    row = db.query_one(
        "SELECT * FROM news WHERE id = %s AND status='published'", (news_id,)
    )
    if not row:
        return jsonify({"error": "Not found"}), 404
    row["image"] = image_url(row["image"])
    row["published_at"] = str(row["published_at"])
    return jsonify(row)
