import base64  # noqa: F401  (audio is returned as base64 strings produced by the speech service)
from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile, status

from app.config import get_settings
from app.schemas.assistant import ChatRequest, ChatResponse, VoiceResponse
from app.schemas.common import Lang
from app.services import assistant_service, sarvam_service
from app.utils.auth import AuthUser, current_user, optional_user
from app.utils.rate_limit import limiter

router = APIRouter(prefix="/api/assistant", tags=["assistant"])


def _uuid_or_none(value: str | None, field: str) -> str | None:
    if not value:
        return None
    try:
        return str(UUID(value))
    except ValueError:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, f"Invalid {field}.")


@router.post("/chat", response_model=ChatResponse)
@limiter.limit("30/minute")
async def chat(request: Request, body: ChatRequest, user: AuthUser | None = Depends(optional_user)):
    user_id = user.id if user else "guest"
    reply, conv, used_kb = await assistant_service.answer(
        user_id,
        body.message,
        body.language,
        str(body.conversation_id) if body.conversation_id else None,
        str(body.detection_id) if body.detection_id else None,
    )
    return ChatResponse(conversation_id=conv, reply=reply, language=body.language, used_knowledge_base=used_kb)


@router.post("/voice", response_model=VoiceResponse)
@limiter.limit("10/minute")
async def voice(
    request: Request,
    audio: UploadFile = File(...),
    language: Lang = Form("en"),
    conversation_id: str | None = Form(None),
    detection_id: str | None = Form(None),
    user: AuthUser | None = Depends(optional_user),
):
    max_bytes = get_settings().max_audio_bytes
    data = await audio.read(max_bytes + 1)
    if len(data) > max_bytes:
        raise HTTPException(status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, "Recording is too long. Please keep it short.")
    if data[:4] != b"RIFF" or data[8:12] != b"WAVE":
        raise HTTPException(status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, "Recording must be a WAV file.")

    conv_in = _uuid_or_none(conversation_id, "conversation id")
    det_in = _uuid_or_none(detection_id, "detection id")

    transcript = await sarvam_service.transcribe(data, language)
    user_id = user.id if user else "guest"
    reply, conv, _ = await assistant_service.answer(user_id, transcript, language, conv_in, det_in, voice=True)
    chunks = await sarvam_service.synthesize(reply, language)
    return VoiceResponse(
        conversation_id=conv, transcript=transcript, reply=reply, language=language, audio_chunks_base64=chunks
    )
