import httpx
from fastapi import HTTPException, status

from app.config import get_settings

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"

SYSTEM_PROMPT = """You are AgriMitra AI, an agricultural assistance system designed to help farmers.

Provide clear, simple, practical agricultural explanations.

Prioritize verified agricultural information.

Never fabricate pesticide dosages, chemical application instructions, or agricultural research.

Distinguish model predictions from confirmed diagnoses.

If information is uncertain, explain the uncertainty.

Support Telugu, Hindi, and English.

Recommend qualified agricultural experts when necessary."""

EXTRA_RULES = """Additional rules:
- Name a specific chemical, product or dose ONLY if it appears in the VERIFIED KNOWLEDGE BASE block below. If the block has no verified recommendation, say plainly that no verified recommendation is on file and advise the farmer to consult the local agricultural officer or Krishi Vigyan Kendra.
- A detected disease is the model's prediction from a photo, never a confirmed diagnosis. Say so when it matters.
- If the question is not about farming, say you can only help with farming questions.
- Use short sentences and simple words. Keep the answer under about {words} words unless the farmer asks for more.
- Write the whole answer in {language}."""

LANGUAGE_INSTRUCTIONS = {
    "te": "CRITICAL LANGUAGE REQUIREMENT: You MUST write the ENTIRE reply in Telugu script (తెలుగు లిపి). Do NOT reply in English or use the English/Latin alphabet.",
    "hi": "CRITICAL LANGUAGE REQUIREMENT: You MUST write the ENTIRE reply in Hindi Devanagari script (हिंदी लिपि). Do NOT reply in English or use the English/Latin alphabet.",
    "en": "Write the answer in clear, friendly English.",
}

LANGUAGE_NAMES = {"en": "English", "hi": "Hindi", "te": "Telugu"}


def build_system_prompt(language: str, context: str, voice: bool) -> str:
    lang_name = LANGUAGE_NAMES.get(language, "English")
    lang_req = LANGUAGE_INSTRUCTIONS.get(language, LANGUAGE_INSTRUCTIONS["en"])
    rules = EXTRA_RULES.format(language=lang_name, words=80 if voice else 150)
    return f"{SYSTEM_PROMPT}\n\n{rules}\n\n{lang_req}\n\n{context}"


async def complete(messages: list[dict], max_tokens: int = 600) -> str:
    s = get_settings()
    if not s.groq_api_key or not s.groq_model:
        raise HTTPException(
            status.HTTP_503_SERVICE_UNAVAILABLE,
            "The assistant is not configured on the server (GROQ_API_KEY / GROQ_MODEL).",
        )
    payload = {"model": s.groq_model, "messages": messages, "temperature": 0.3, "max_tokens": max_tokens}
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            res = await client.post(GROQ_URL, json=payload, headers={"Authorization": f"Bearer {s.groq_api_key}"})
    except httpx.HTTPError:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, "The assistant could not be reached. Please try again.")
    if res.status_code == 429:
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "The assistant is busy. Please try again in a moment.")
    if res.status_code != 200:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, "The assistant is unavailable right now.")
    try:
        return res.json()["choices"][0]["message"]["content"].strip()
    except (KeyError, IndexError, ValueError):
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, "The assistant returned an unreadable answer.")
