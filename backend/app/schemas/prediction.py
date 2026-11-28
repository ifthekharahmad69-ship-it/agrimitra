from pydantic import BaseModel, Field

from app.schemas.common import DiseaseKnowledge


class TopPrediction(BaseModel):
    disease: str
    confidence: float = Field(ge=0, le=1)


class PredictionResponse(BaseModel):
    success: bool = True
    predicted_disease: str
    confidence: float = Field(ge=0, le=1)
    top_predictions: list[TopPrediction]
    requires_expert_confirmation: bool
    disclaimer: str = (
        "This is a model prediction from a photo, not a confirmed diagnosis. "
        "Confirm with an agricultural expert before treating."
    )
    detection_id: str | None = None
    knowledge: DiseaseKnowledge | None = None


class ErrorResponse(BaseModel):
    success: bool = False
    error: str
