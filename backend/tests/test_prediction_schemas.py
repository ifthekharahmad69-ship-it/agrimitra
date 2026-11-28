from app.schemas.prediction import PredictionResponse, TopPrediction
from app.schemas.assistant import ExplainDetectionRequest, ExplainDetectionResponse


def test_prediction_response_schema():
    top = [
        TopPrediction(disease="rice_blast", confidence=0.94),
        TopPrediction(disease="brown_spot", confidence=0.04),
        TopPrediction(disease="normal", confidence=0.02),
    ]
    resp = PredictionResponse(
        predicted_disease="rice_blast",
        confidence=0.94,
        requires_expert_confirmation=False,
        prediction_status="confident",
        top_predictions=top,
    )
    assert resp.predicted_disease == "rice_blast"
    assert resp.confidence == 0.94
    assert resp.requires_expert_confirmation is False


def test_explain_detection_request_schema():
    req = ExplainDetectionRequest(disease="rice_blast", confidence=0.95, language="te")
    assert req.disease == "rice_blast"
    assert req.confidence == 0.95
    assert req.language == "te"


def test_explain_detection_response_schema():
    resp = ExplainDetectionResponse(
        explanation_text="రైస్ బ్లాస్ట్ రోగం గుర్తించబడింది.",
        audio_chunks_base64=["UklGRi4AAABXQVZFZm10"],
        audio_mime="audio/wav",
        language="te",
    )
    assert resp.language == "te"
    assert len(resp.audio_chunks_base64) == 1
