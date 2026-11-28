import logging
import re

from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile, status
from starlette.concurrency import run_in_threadpool

from app.config import get_settings
from app.schemas.prediction import PredictionResponse
from app.services import data_service
from app.services.model_service import InvalidImageError, ModelNotLoadedError
from app.utils.auth import AuthUser, optional_user
from app.utils.image_validation import EXTENSIONS, read_validated_image
from app.utils.rate_limit import limiter

logger = logging.getLogger("agrimitra.predict")
router = APIRouter(prefix="/api", tags=["prediction"])

UUID_RE = re.compile(r"^[0-9a-fA-F-]{36}$")


@router.post("/predict", response_model=PredictionResponse)
@limiter.limit("20/minute")
async def predict(
    request: Request,
    file: UploadFile = File(...),
    save: bool = Form(False),
    crop_id: str | None = Form(None),
    user: AuthUser | None = Depends(optional_user),
):
    settings = get_settings()
    service = request.app.state.model_service
    if not service.is_loaded:
        raise HTTPException(
            status.HTTP_503_SERVICE_UNAVAILABLE,
            "Disease model is not available. Ask the administrator to install the checkpoint.",
        )
    if save and user is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Log in to save a diagnosis.")
    if crop_id and not UUID_RE.match(crop_id):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Invalid crop id.")

    image_bytes, mime = await read_validated_image(file, settings.max_image_bytes)
    try:
        result = service.predict(image_bytes)
    except InvalidImageError as exc:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, str(exc)) from exc
    except ModelNotLoadedError as exc:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, str(exc)) from exc
    except Exception:
        logger.exception("Prediction failed")
        raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR, "Prediction failed.")

    knowledge = None
    if settings.supabase_configured:
        try:
            knowledge = await run_in_threadpool(data_service.get_knowledge, result["predicted_disease"])
        except Exception:
            logger.warning("Could not load disease knowledge", exc_info=True)

    detection_id = None
    if save and user:
        if crop_id and not await run_in_threadpool(data_service.crop_belongs_to, user.id, crop_id):
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "That crop does not belong to your account.")
        try:
            row = await run_in_threadpool(
                data_service.save_detection, user.id, crop_id, image_bytes, mime, EXTENSIONS[mime], result
            )
            detection_id = row["id"]
        except HTTPException:
            raise
        except Exception:
            logger.exception("Could not save detection")
            raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR, "The result could not be saved. Please try again.")

    return PredictionResponse(**result, detection_id=detection_id, knowledge=knowledge)
