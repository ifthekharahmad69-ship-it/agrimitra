from typing import Literal

from pydantic import BaseModel

from app.schemas.common import DiseaseKnowledge


class DetectionOut(BaseModel):
    id: str
    crop_id: str | None = None
    image_url: str
    signed_image_url: str | None = None
    predicted_disease: str
    confidence: float
    prediction_status: Literal["confident", "needs_expert_confirmation"]
    created_at: str
    knowledge: DiseaseKnowledge | None = None


class DetectionList(BaseModel):
    items: list[DetectionOut]


class ReportRequest(BaseModel):
    detection_id: str


class ReportOut(BaseModel):
    report_id: str
    report_url: str
