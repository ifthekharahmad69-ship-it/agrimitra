import base64  # noqa: F401  (audio is returned as base64 strings produced by the speech service)
from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile, status
from starlette.concurrency import run_in_threadpool

from app.config import get_settings
from app.ml.class_names import disease_label
from app.schemas.assistant import ChatRequest, ChatResponse, VoiceResponse, ExplainDetectionRequest, ExplainDetectionResponse
from app.schemas.common import Lang
from app.services import assistant_service, data_service, groq_service, sarvam_service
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
    if len(data) < 100:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Audio recording is empty.")

    conv_in = _uuid_or_none(conversation_id, "conversation id")
    det_in = _uuid_or_none(detection_id, "detection id")

    filename = audio.filename or "speech.wav"
    content_type = audio.content_type or "audio/wav"
    transcript = await sarvam_service.transcribe(data, language, filename, content_type)
    user_id = user.id if user else "guest"
    reply, conv, _ = await assistant_service.answer(user_id, transcript, language, conv_in, det_in, voice=True)
    chunks: list[str] = []
    try:
        chunks = await sarvam_service.synthesize(reply, language)
    except Exception:
        pass
    return VoiceResponse(
        conversation_id=conv, transcript=transcript, reply=reply, language=language, audio_chunks_base64=chunks
    )


@router.post("/explain-detection", response_model=ExplainDetectionResponse)
@limiter.limit("20/minute")
async def explain_detection(request: Request, body: ExplainDetectionRequest):
    disease_name = body.disease
    conf_pct = round(body.confidence * 100, 1)
    lang = body.language

    # Fetch knowledge from database if available
    knowledge = None
    try:
        knowledge = await run_in_threadpool(data_service.get_knowledge, disease_name)
    except Exception:
        pass

    label = disease_label(disease_name)
    desc = (knowledge.get("description") if knowledge else "") or "Common condition in rice crops."
    symptoms = (knowledge.get("symptoms") if knowledge else "") or "Lesions and spotting on leaves."
    prevention = (knowledge.get("prevention") if knowledge else "") or "Ensure balanced fertilizer and water drainage."
    remedy = (knowledge.get("verified_recommendations") if knowledge else "") or "Consult your local Krishi Vigyan Kendra."

    system_prompt = (
        f"You are AgriMitra AI, a compassionate Indian agricultural advisor speaking directly to a farmer. "
        f"Generate a clear, friendly spoken voice explanation in {lang} (Telugu if 'te', Hindi if 'hi', English if 'en'). "
        f"Include:\n"
        f"1. Detection: Name of the disease ({label}) and model confidence ({conf_pct}%).\n"
        f"2. What the image shows / symptoms on the leaf.\n"
        f"3. Practical precautions and remedies to overcome and treat this disease.\n"
        f"Write 3-4 natural conversational spoken sentences. Do NOT use markdown symbols, stars, hashtags, or bullet points."
    )

    user_msg = f"Disease: {label}, Confidence: {conf_pct}%, Description: {desc}, Symptoms: {symptoms}, Prevention: {prevention}, Remedy: {remedy}"

    explanation = ""
    try:
        explanation = await groq_service.complete(
            [{"role": "system", "content": system_prompt}, {"role": "user", "content": user_msg}],
            max_tokens=300,
        )
    except Exception:
        if lang == "te":
            explanation = f"మీ వరి ఆకులో {label} {conf_pct} శాతం ఖచ్చితత్వంతో కనుగొనబడింది. ఆకులపై మచ్చలు వ్యాధి లక్షణాలు. నివారణకు సరైన నీటి యాజమాన్యం పాటించండి మరియు తగిన మందులను పిచికారీ చేయండి."
        elif lang == "hi":
            explanation = f"आपकी धान की पत्ती में {label} {conf_pct} प्रतिशत सटीकता के साथ पाया गया है। पत्तियों पर धब्बे इसके मुख्य लक्षण हैं। रोकथाम के लिए संतुलित उर्वरक और उचित जल प्रबंधन अपनाएं।"
        else:
            explanation = f"Your rice crop has been diagnosed with {label} at {conf_pct}% confidence. The leaf shows visible lesions. To overcome this, ensure proper field drainage and apply recommended treatments."

    chunks: list[str] = []
    try:
        chunks = await sarvam_service.synthesize(explanation, lang)
    except Exception:
        pass

    return ExplainDetectionResponse(
        explanation_text=explanation,
        audio_chunks_base64=chunks,
        audio_mime="audio/wav",
        language=lang,
    )

