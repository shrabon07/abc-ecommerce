import datetime

import bcrypt
import jwt

from .config import JWT_SECRET, JWT_ALGO, TOKEN_EXPIRY_HOURS


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode("utf-8"), password_hash.encode("utf-8"))
    except Exception:
        return False


def create_token(payload: dict) -> str:
    payload = dict(payload)
    payload["exp"] = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(
        hours=TOKEN_EXPIRY_HOURS
    )
    payload["iat"] = datetime.datetime.now(datetime.timezone.utc)
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGO)


def decode_token(token: str):
    return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGO])
