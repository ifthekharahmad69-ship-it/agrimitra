from uuid import UUID

from pydantic import BaseModel, Field

from app.schemas.common import Lang


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=1000)
    language: Lang = "en"
    conversation_id: UUID | None = None
    detection_id: UUID | None = None


class ChatResponse(BaseModel):
    conversation_id: str
    reply: str
    language: Lang
    used_knowledge_base: bool


class VoiceResponse(BaseModel):
    conversation_id: str
    transcript: str
    reply: str
    language: Lang
    audio_chunks_base64: list[str]
    audio_mime: str = "audio/wav"


class ExplainDetectionRequest(BaseModel):
    disease: str
    confidence: float
    language: Lang = "en"
    requires_expert: bool = False


class ExplainDetectionResponse(BaseModel):
    explanation_text: str
    audio_chunks_base64: list[str]
    audio_mime: str = "audio/wav"
    language: Lang

