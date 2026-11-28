import time
from dataclasses import dataclass

import httpx
from fastapi import Header, HTTPException, status

from app.config import get_settings


@dataclass(frozen=True)
class AuthUser:
    id: str
    email: str | None


_CACHE: dict[str, tuple[float, AuthUser]] = {}
_TTL_SECONDS = 60


async def _verify(token: str) -> AuthUser:
    s = get_settings()
    if not s.supabase_configured:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Sign-in is not configured on the server.")

    hit = _CACHE.get(token)
    if hit and hit[0] > time.monotonic():
        return hit[1]

    try:
        async with httpx.AsyncClient(timeout=10) as client:
            res = await client.get(
                f"{s.supabase_url}/auth/v1/user",
                headers={"Authorization": f"Bearer {token}", "apikey": s.supabase_service_role_key},
            )
    except httpx.HTTPError:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Could not reach the sign-in service.")
    if res.status_code != 200:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Please log in again.")

    data = res.json()
    user = AuthUser(id=data["id"], email=data.get("email"))
    if len(_CACHE) > 1000:
        _CACHE.clear()
    _CACHE[token] = (time.monotonic() + _TTL_SECONDS, user)
    return user


def _bearer(authorization: str | None) -> str | None:
    if not authorization:
        return None
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not token:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid authorization header.")
    return token


async def current_user(authorization: str | None = Header(default=None)) -> AuthUser:
    token = _bearer(authorization)
    if not token:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Please log in to continue.")
    return await _verify(token)


async def optional_user(authorization: str | None = Header(default=None)) -> AuthUser | None:
    token = _bearer(authorization)
    return await _verify(token) if token else None
