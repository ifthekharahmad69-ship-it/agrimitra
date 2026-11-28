from functools import lru_cache

from fastapi import HTTPException, status
from supabase import Client, create_client

from app.config import get_settings


@lru_cache
def _client() -> Client:
    s = get_settings()
    return create_client(s.supabase_url, s.supabase_service_role_key)


def get_client() -> Client:
    """Service-role client. It bypasses Row Level Security, so every query made with it
    MUST filter by the verified user id. Never expose this key to the browser."""
    if not get_settings().supabase_configured:
        raise HTTPException(
            status.HTTP_503_SERVICE_UNAVAILABLE,
            "The database is not configured on the server (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).",
        )
    return _client()
