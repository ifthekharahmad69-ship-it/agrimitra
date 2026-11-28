import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from app.config import get_settings
from app.routes import assistant, detections, farmer, prediction, reports
from app.services.model_service import ModelService
from app.utils.rate_limit import limiter

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("agrimitra")


@asynccontextmanager
async def lifespan(app: FastAPI):
    if not hasattr(app.state, "model_service") or app.state.model_service is None:
        settings = get_settings()
        service = ModelService(settings.model_checkpoint_path, settings.confidence_threshold)
        try:
            service.load()  # loaded once at startup, reused for every request
        except FileNotFoundError as exc:
            logger.warning("%s", exc)
        except Exception:
            logger.exception("Model checkpoint could not be loaded")
        app.state.model_service = service
    yield


app = FastAPI(title="AgriMitra AI API", version="1.0.0", lifespan=lifespan)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response


@app.exception_handler(RequestValidationError)
async def validation_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(status_code=422, content={"success": False, "error": "Invalid request."})


@app.exception_handler(StarletteHTTPException)
async def http_handler(request: Request, exc: StarletteHTTPException):
    return JSONResponse(status_code=exc.status_code, content={"success": False, "error": str(exc.detail)})


@app.exception_handler(Exception)
async def unhandled_handler(request: Request, exc: Exception):
    logger.exception("Unhandled error")
    return JSONResponse(status_code=500, content={"success": False, "error": "Internal server error."})


@app.get("/health")
@app.get("/api/health")
async def health(request: Request):
    return {
        "status": "healthy",
        "service": "AgriMitra AI API",
        "version": "1.0.0",
        "model_loaded": getattr(request.app.state, "model_service", None) is not None and request.app.state.model_service.is_loaded,
    }


for router in (prediction.router, assistant.router, farmer.router, detections.router, reports.router):
    app.include_router(router)
