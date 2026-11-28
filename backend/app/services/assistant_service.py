import uuid

from starlette.concurrency import run_in_threadpool

from app.ml.class_names import disease_label
from app.services import data_service, groq_service


def _knowledge_block(rows: list[dict]) -> str:
    if not rows:
        return "VERIFIED KNOWLEDGE BASE:\n(No entry matched this question. Do not state treatments; explain that no verified information is on file.)"
    parts = ["VERIFIED KNOWLEDGE BASE:"]
    for r in rows:
        verified = r.get("last_verified_at")
        parts.append(
            f"[{disease_label(r['disease_name'])}]\n"
            f"Description: {r.get('description') or 'n/a'}\n"
            f"Symptoms: {r.get('symptoms') or 'n/a'}\n"
            f"Causes: {r.get('causes') or 'n/a'}\n"
            f"Prevention: {r.get('prevention') or 'n/a'}\n"
            f"Verified recommendations: {r.get('verified_recommendations') or 'NONE ON FILE'}\n"
            f"Source: {r.get('source_name') or 'not recorded'}; "
            f"{'verified ' + str(verified) if verified else 'NOT yet verified by an expert'}"
        )
    return "\n\n".join(parts)


def _match(message: str, rows: list[dict]) -> list[dict]:
    text = message.lower()
    hits = []
    for r in rows:
        name = r["disease_name"]
        if name == "normal":
            continue
        variants = {name, name.replace("_", " "), disease_label(name).lower()}
        if any(v in text for v in variants):
            hits.append(r)
    return hits


async def answer(
    user_id: str,
    message: str,
    language: str,
    conversation_id: str | None,
    detection_id: str | None,
    voice: bool = False,
) -> tuple[str, str, bool]:
    """Returns (reply, conversation_id, used_knowledge_base)."""
    conv = conversation_id or str(uuid.uuid4())
    knowledge = await run_in_threadpool(data_service.all_knowledge)
    by_name = {r["disease_name"]: r for r in knowledge}

    context_parts: list[str] = []
    selected: list[dict] = []

    if detection_id:
        det = await run_in_threadpool(data_service.get_detection, user_id, detection_id)
        if det:
            context_parts.append(
                "DETECTION CONTEXT (the model's prediction from the farmer's photo, NOT a confirmed diagnosis):\n"
                f"Predicted: {disease_label(det['predicted_disease'])}; "
                f"model confidence: {det['confidence'] * 100:.1f}%; "
                f"status: {'low confidence, expert confirmation needed' if det['prediction_status'] != 'confident' else 'confident'}"
            )
            if det["predicted_disease"] in by_name:
                selected.append(by_name[det["predicted_disease"]])

    for r in _match(message, knowledge):
        if r not in selected:
            selected.append(r)

    context_parts.append(_knowledge_block(selected))
    system = groq_service.build_system_prompt(language, "\n\n".join(context_parts), voice)

    history = (
        await run_in_threadpool(data_service.chat_history, user_id, conv)
        if user_id and user_id != "guest"
        else []
    )
    messages: list[dict] = [{"role": "system", "content": system}]
    for h in history:
        messages.append({"role": "user", "content": h["message"]})
        messages.append({"role": "assistant", "content": h["response"]})
    messages.append({"role": "user", "content": message})

    reply = await groq_service.complete(messages, max_tokens=350 if voice else 600)
    if user_id and user_id != "guest":
        try:
            await run_in_threadpool(data_service.save_chat, user_id, conv, message, reply, language)
        except Exception:
            pass
    return reply, conv, bool(selected)
