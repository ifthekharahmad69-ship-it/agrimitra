from typing import Literal

from pydantic import BaseModel

Lang = Literal["en", "hi", "te"]


class DiseaseKnowledge(BaseModel):
    disease_name: str
    description: str | None = None
    symptoms: str | None = None
    causes: str | None = None
    prevention: str | None = None
    verified_recommendations: str | None = None
    source_name: str | None = None
    source_url: str | None = None
    last_verified_at: str | None = None
