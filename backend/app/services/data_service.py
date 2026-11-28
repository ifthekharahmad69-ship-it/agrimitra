"""Supabase data access. Sync functions: call them with run_in_threadpool from async routes.

Every query that touches private data filters by the verified user id, because the
service-role client bypasses Row Level Security."""
import uuid
from datetime import datetime, timezone
from typing import Any

from app.config import get_settings
from app.database.supabase import get_client


def _rows(res: Any) -> list[dict]:
    return list(res.data or [])


# ---------- profiles ----------
def get_profile(user_id: str) -> dict:
    sb = get_client()
    rows = _rows(sb.table("profiles").select("*").eq("id", user_id).limit(1).execute())
    if rows:
        return rows[0]
    return _rows(sb.table("profiles").upsert({"id": user_id}).execute())[0]


def update_profile(user_id: str, patch: dict) -> dict:
    sb = get_client()
    get_profile(user_id)  # make sure the row exists
    if not patch:
        return get_profile(user_id)
    return _rows(sb.table("profiles").update(patch).eq("id", user_id).execute())[0]


# ---------- knowledge ----------
def all_knowledge() -> list[dict]:
    return _rows(get_client().table("disease_knowledge").select("*").execute())


def get_knowledge(disease_name: str) -> dict | None:
    rows = _rows(get_client().table("disease_knowledge").select("*").eq("disease_name", disease_name).limit(1).execute())
    return rows[0] if rows else None


# ---------- storage ----------
def upload_bytes(bucket: str, path: str, data: bytes, content_type: str) -> None:
    get_client().storage.from_(bucket).upload(path, data, {"content-type": content_type})


def download_bytes(bucket: str, path: str) -> bytes:
    return get_client().storage.from_(bucket).download(path)


def signed_url(bucket: str, path: str) -> str | None:
    s = get_settings()
    try:
        res = get_client().storage.from_(bucket).create_signed_url(path, s.signed_url_seconds)
    except Exception:
        return None
    url = res.get("signedURL") or res.get("signedUrl")
    if not url:
        return None
    return url if url.startswith("http") else f"{s.supabase_url}/storage/v1{url}"


# ---------- crops ----------
def crop_belongs_to(user_id: str, crop_id: str) -> bool:
    rows = _rows(get_client().table("crops").select("id").eq("id", crop_id).eq("user_id", user_id).limit(1).execute())
    return bool(rows)


# ---------- detections ----------
def save_detection(user_id: str, crop_id: str | None, image: bytes, mime: str, ext: str, result: dict) -> dict:
    s = get_settings()
    try:
        get_profile(user_id)  # ensure profile row exists to satisfy foreign key
    except Exception:
        pass
    path = f"{user_id}/{uuid.uuid4()}.{ext}"
    upload_bytes(s.leaf_bucket, path, image, mime)
    row = {
        "user_id": user_id,
        "crop_id": crop_id,
        "image_url": path,
        "predicted_disease": result["predicted_disease"],
        "confidence": result["confidence"],
        "prediction_status": "needs_expert_confirmation" if result["requires_expert_confirmation"] else "confident",
    }
    return _rows(get_client().table("disease_detections").insert(row).execute())[0]


def list_detections(user_id: str, limit: int = 50) -> list[dict]:
    rows = _rows(
        get_client()
        .table("disease_detections")
        .select("*")
        .eq("user_id", user_id)
        .order("created_at", desc=True)
        .limit(limit)
        .execute()
    )
    bucket = get_settings().leaf_bucket
    for r in rows:
        r["signed_image_url"] = signed_url(bucket, r["image_url"])
    return rows


def get_detection(user_id: str, detection_id: str) -> dict | None:
    rows = _rows(
        get_client().table("disease_detections").select("*").eq("id", detection_id).eq("user_id", user_id).limit(1).execute()
    )
    if not rows:
        return None
    row = rows[0]
    row["signed_image_url"] = signed_url(get_settings().leaf_bucket, row["image_url"])
    return row


# ---------- chat ----------
def chat_history(user_id: str, conversation_id: str, limit: int = 6) -> list[dict]:
    rows = _rows(
        get_client()
        .table("chat_history")
        .select("message,response")
        .eq("user_id", user_id)
        .eq("conversation_id", conversation_id)
        .order("created_at", desc=True)
        .limit(limit)
        .execute()
    )
    return list(reversed(rows))


def save_chat(user_id: str, conversation_id: str, message: str, response: str, language: str) -> None:
    get_client().table("chat_history").insert(
        {
            "user_id": user_id,
            "conversation_id": conversation_id,
            "message": message,
            "response": response,
            "language": language,
        }
    ).execute()


# ---------- reports ----------
def save_report(user_id: str, detection_id: str, pdf: bytes) -> tuple[dict, str | None]:
    s = get_settings()
    path = f"{user_id}/{detection_id}-{uuid.uuid4().hex[:8]}.pdf"
    upload_bytes(s.report_bucket, path, pdf, "application/pdf")
    row = _rows(
        get_client().table("farmer_reports").insert({"user_id": user_id, "detection_id": detection_id, "report_url": path}).execute()
    )[0]
    return row, signed_url(s.report_bucket, path)


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()
