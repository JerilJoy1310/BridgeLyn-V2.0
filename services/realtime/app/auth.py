"""Websocket auth — verify the core's SimpleJWT access token (ADR-013)."""
from __future__ import annotations

import jwt

from .config import get_settings


def user_id_from_token(token: str) -> str | None:
    """Return the user id from a valid access token, or None if invalid/expired."""
    if not token:
        return None
    s = get_settings()
    try:
        payload = jwt.decode(token, s.jwt_secret, algorithms=[s.jwt_algorithm])
    except jwt.PyJWTError:
        return None
    user_id = payload.get(s.jwt_user_id_claim)
    return str(user_id) if user_id is not None else None
