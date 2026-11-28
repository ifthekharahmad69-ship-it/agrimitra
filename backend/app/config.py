from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=(".env", "backend/.env"), extra="ignore")

    app_env: str = "development"
    allowed_origins: str = "http://localhost:3000"

    model_checkpoint_path: str = "ml_models/efficientnet_b0_rice.pth"
    confidence_threshold: float = 0.70
    max_image_bytes: int = 5 * 1024 * 1024
    max_audio_bytes: int = 10 * 1024 * 1024

    supabase_url: str = ""
    supabase_service_role_key: str = ""

    groq_api_key: str = ""
    groq_model: str = ""

    sarvam_api_key: str = ""
    sarvam_stt_model: str = "saaras:v3"
    sarvam_tts_model: str = "bulbul:v3"
    sarvam_tts_speaker: str = "shubh"

    leaf_bucket: str = "leaf-images"
    report_bucket: str = "reports"
    signed_url_seconds: int = 3600

    @property
    def origins(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]

    @property
    def supabase_configured(self) -> bool:
        return bool(self.supabase_url and self.supabase_service_role_key)


@lru_cache
def get_settings() -> Settings:
    return Settings()
