import os

from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS

from .config import API_PREFIX, FRONTEND_DIST, UPLOAD_ROOT, UPLOAD_URL
from .routers import auth, catalog, orders, admin, admin_hr, admin_upload


def create_app():
    app = Flask(__name__, static_folder=None)
    CORS(app, expose_headers=["Content-Disposition"])

    os.makedirs(UPLOAD_ROOT, exist_ok=True)

    @app.route(API_PREFIX + "/health")
    def health():
        return jsonify({"ok": True, "service": "abcsourcing-pos"})

    @app.route(API_PREFIX + "/base")
    def base():
        return jsonify({"api": API_PREFIX, "version": "1.0"})

    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"error": "Not found"}), 404

    @app.errorhandler(405)
    def method_not_allowed(e):
        return jsonify({"error": "Method not allowed"}), 405

    @app.errorhandler(Exception)
    def handle_exception(e):
        app.logger.exception("Unhandled error")
        return jsonify({"error": str(e)}), 500

    app.register_blueprint(auth.bp)
    app.register_blueprint(catalog.bp)
    app.register_blueprint(orders.bp)
    app.register_blueprint(admin.bp)
    app.register_blueprint(admin_hr.bp)
    app.register_blueprint(admin_upload.bp)

    @app.route(UPLOAD_URL + "/<path:filename>")
    def uploaded_file(filename):
        return send_from_directory(UPLOAD_ROOT, filename)

    if os.path.isdir(FRONTEND_DIST):
        @app.route("/")
        def index():
            return send_from_directory(FRONTEND_DIST, "index.html")

        @app.route("/<path:path>")
        def static_proxy(path):
            file_path = os.path.join(FRONTEND_DIST, path)
            if path.startswith(API_PREFIX.lstrip("/")):
                return jsonify({"error": "Not found"}), 404
            if os.path.isfile(file_path):
                return send_from_directory(FRONTEND_DIST, path)
            return send_from_directory(FRONTEND_DIST, "index.html")

    return app
