import os
import uuid

from flask import Blueprint, jsonify, request

from ..auth_utils import require_admin
from ..config import API_PREFIX, UPLOAD_ROOT, UPLOAD_URL

bp = Blueprint("admin_upload", __name__, url_prefix=API_PREFIX + "/admin/upload")

ALLOWED = {"jpg", "jpeg", "png", "webp", "gif", "svg"}


@bp.post("")
@require_admin
def upload():
    if "file" not in request.files:
        return jsonify({"error": "No file provided"}), 400
    f = request.files["file"]
    if not f.filename:
        return jsonify({"error": "Empty filename"}), 400
    ext = f.filename.rsplit(".", 1)[-1].lower() if "." in f.filename else ""
    if ext not in ALLOWED:
        return jsonify({"error": "File type not allowed"}), 400
    name = uuid.uuid4().hex + "." + ext
    f.save(os.path.join(UPLOAD_ROOT, name))
    return jsonify({"url": UPLOAD_URL + "/" + name, "path": "uploads/" + name}), 201
