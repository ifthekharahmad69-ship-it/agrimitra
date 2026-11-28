import re

import httpx
from fastapi import HTTPException, status

from app.config import get_settings

BASE = "https://api.sarvam.ai"
SPEECH_CODES = {"en": "en-IN", "hi": "hi-IN", "te": "te-IN"}
MAX_TTS_CHARS = 1500  # well under the documented per-request limits


def _key() -> str:
    key = get_settings().sarvam_api_key
    if not key:
        raise HTTPException(
            status.HTTP_503_SERVICE_UNAVAILABLE, "Voice is not configured on the server (SARVAM_API_KEY)."
        )
    return key


async def transcribe(audio: bytes, language: str, filename: str = "speech.wav", content_type: str = "audio/wav") -> str:
    s = get_settings()
    try:
        async with httpx.AsyncClient(timeout=60) as client:
            res = await client.post(
                f"{BASE}/speech-to-text",
                headers={"api-subscription-key": _key()},
                files={"file": (filename, audio, content_type)},
                data={"model": s.sarvam_stt_model, "mode": "transcribe", "language_code": SPEECH_CODES.get(language, "en-IN")},
            )
    except httpx.HTTPError:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, "The speech service could not be reached.")
    if res.status_code != 200:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, "Could not understand the recording. Please try again.")
    text = (res.json().get("transcript") or "").strip()
    if not text:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "No speech was detected. Please try again.")
    return text


def _plain(text: str) -> str:
    text = re.sub(r"[*_#`>]+", "", text)
    return re.sub(r"\s+", " ", text).strip()


def _chunks(text: str) -> list[str]:
    parts = re.split(r"(?<=[.!?।])\s+", _plain(text))
    out: list[str] = []
    cur = ""
    for p in parts:
        while len(p) > MAX_TTS_CHARS:
            out.append(p[:MAX_TTS_CHARS])
            p = p[MAX_TTS_CHARS:]
        if len(cur) + len(p) + 1 > MAX_TTS_CHARS and cur:
            out.append(cur)
            cur = p
        else:
            cur = f"{cur} {p}".strip()
    if cur:
        out.append(cur)
    return out


async def synthesize(text: str, language: str) -> list[str]:
    """Returns base64 WAV chunks, one per request, in order."""
    s = get_settings()
    audios: list[str] = []
    try:
        async with httpx.AsyncClient(timeout=60) as client:
            for chunk in _chunks(text):
                res = await client.post(
                    f"{BASE}/text-to-speech",
                    headers={"api-subscription-key": _key()},
                    json={
                        "text": chunk,
                        "target_language_code": SPEECH_CODES[language],
                        "model": s.sarvam_tts_model,
                        "speaker": s.sarvam_tts_speaker,
                    },
                )
                if res.status_code != 200:
                    raise HTTPException(status.HTTP_502_BAD_GATEWAY, "Could not create the spoken answer.")
                audios.extend(res.json().get("audios") or [])
    except httpx.HTTPError:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, "The speech service could not be reached.")
    return audios
