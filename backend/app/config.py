import os

from dotenv import load_dotenv

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
load_dotenv(os.path.join(BASE_DIR, ".env"))

DB_HOST = os.environ.get("DB_HOST", "localhost")
DB_PORT = int(os.environ.get("DB_PORT", "3306"))
DB_USER = os.environ.get("DB_USER", "root")
DB_PASS = os.environ.get("DB_PASS", "")
DB_NAME = os.environ.get("DB_NAME", "abcsourcing_pos")

JWT_SECRET = os.environ.get("JWT_SECRET", "change-this-secret-in-production")
JWT_ALGO = "HS256"
TOKEN_EXPIRY_HOURS = 24 * 30

# Base URL of the API, e.g. "" when served from root, or "/api" on cPanel.
# The React app reads the same value from the /api/base endpoint at runtime.
API_PREFIX = "/api"

FRONTEND_DIST = os.path.join(BASE_DIR, "..", "frontend", "dist")
UPLOAD_ROOT = os.path.join(BASE_DIR, "uploads")
UPLOAD_URL = API_PREFIX + "/uploads"
