from fastapi import APIRouter, Depends, HTTPException, status
from starlette.concurrency import run_in_threadpool

from app.schemas.detection import DetectionList, DetectionOut
from app.services import data_service
from app.utils.auth import AuthUser, current_user

router = APIRouter(prefix="/api/detections", tags=["detections"])


@router.get("", response_model=DetectionList)
async def list_detections(user: AuthUser = Depends(current_user)):
    rows = await run_in_threadpool(data_service.list_detections, user.id)
    return DetectionList(items=rows)


@router.get("/{detection_id}", response_model=DetectionOut)
async def get_detection(detection_id: str, user: AuthUser = Depends(current_user)):
    try:
        row = await run_in_threadpool(data_service.get_detection, user.id, detection_id)
    except HTTPException:
        raise
    except Exception:
        # Malformed ids are rejected by Postgres; treat them as not found.
        row = None
    if not row:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Diagnosis not found.")
    row["knowledge"] = await run_in_threadpool(data_service.get_knowledge, row["predicted_disease"])
    return row
