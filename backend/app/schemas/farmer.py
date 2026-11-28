from pydantic import BaseModel, Field

from app.schemas.common import Lang


class ProfileOut(BaseModel):
    id: str
    full_name: str | None = None
    phone: str | None = None
    preferred_language: Lang = "en"
    location: str | None = None
    created_at: str


class ProfileUpdate(BaseModel):
    full_name: str | None = Field(default=None, max_length=120)
    phone: str | None = Field(default=None, max_length=20)
    location: str | None = Field(default=None, max_length=160)
    preferred_language: Lang | None = None
