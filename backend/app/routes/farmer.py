from fastapi import APIRouter, Depends
from starlette.concurrency import run_in_threadpool

from app.schemas.farmer import ProfileOut, ProfileUpdate
from app.services import data_service
from app.utils.auth import AuthUser, current_user

router = APIRouter(prefix="/api/farmer", tags=["farmer"])


@router.get("/profile", response_model=ProfileOut)
async def read_profile(user: AuthUser = Depends(current_user)):
    return await run_in_threadpool(data_service.get_profile, user.id)


@router.put("/profile", response_model=ProfileOut)
async def write_profile(body: ProfileUpdate, user: AuthUser = Depends(current_user)):
    patch = body.model_dump(exclude_unset=True)
    return await run_in_threadpool(data_service.update_profile, user.id, patch)
