import logging

from fastapi import APIRouter, Depends, HTTPException, Request, status
from starlette.concurrency import run_in_threadpool

from app.config import get_settings
from app.schemas.detection import ReportOut, ReportRequest
from app.services import data_service
from app.services.report_service import build_report
from app.utils.auth import AuthUser, current_user
from app.utils.rate_limit import limiter

logger = logging.getLogger("agrimitra.reports")
router = APIRouter(prefix="/api", tags=["reports"])


@router.post("/reports", response_model=ReportOut)
@limiter.limit("10/minute")
async def create_report(request: Request, body: ReportRequest, user: AuthUser = Depends(current_user)):
    try:
        detection = await run_in_threadpool(data_service.get_detection, user.id, body.detection_id)
    except HTTPException:
        raise
    except Exception:
        detection = None
    if not detection:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Diagnosis not found.")

    knowledge = await run_in_threadpool(data_service.get_knowledge, detection["predicted_disease"])
    image = None
    try:
        image = await run_in_threadpool(data_service.download_bytes, get_settings().leaf_bucket, detection["image_url"])
    except Exception:
        logger.warning("Could not load the leaf image for the report", exc_info=True)

    pdf = await run_in_threadpool(build_report, detection, knowledge, image)
    try:
        row, url = await run_in_threadpool(data_service.save_report, user.id, detection["id"], pdf)
    except HTTPException:
        raise
    except Exception:
        logger.exception("Could not store the report")
        raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR, "The report could not be saved. Please try again.")
    if not url:
        raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR, "The report was saved but its link could not be created.")
    return ReportOut(report_id=row["id"], report_url=url)
