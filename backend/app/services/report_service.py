import io
from datetime import datetime
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import Image, Paragraph, SimpleDocTemplate, Spacer

from app.ml.class_names import disease_label


def _p(text: str, style) -> Paragraph:
    return Paragraph(escape(text).replace("\n", "<br/>"), style)


def build_report(detection: dict, knowledge: dict | None, image: bytes | None) -> bytes:
    styles = getSampleStyleSheet()
    h1 = ParagraphStyle("h1", parent=styles["Title"], textColor=colors.HexColor("#14301F"), fontSize=20)
    h2 = ParagraphStyle("h2", parent=styles["Heading2"], textColor=colors.HexColor("#265C2F"), spaceBefore=10)
    body = ParagraphStyle("body", parent=styles["BodyText"], leading=14)
    small = ParagraphStyle("small", parent=body, fontSize=8, textColor=colors.HexColor("#555555"))

    buf = io.BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=16 * mm, bottomMargin=16 * mm,
                            title="AgriMitra AI diagnosis report")
    flow = [_p("AgriMitra AI: diagnosis report", h1)]
    created = detection.get("created_at", "")
    try:
        created = datetime.fromisoformat(created.replace("Z", "+00:00")).strftime("%d %b %Y, %H:%M UTC")
    except ValueError:
        pass
    flow.append(_p(f"Date of check: {created}", small))
    flow.append(Spacer(1, 6 * mm))

    if image:
        try:
            img = Image(io.BytesIO(image))
            ratio = min(80 * mm / img.drawWidth, 80 * mm / img.drawHeight, 1)
            img.drawWidth *= ratio
            img.drawHeight *= ratio
            flow += [img, Spacer(1, 4 * mm)]
        except Exception:
            pass

    flow.append(_p(f"Most likely result: {disease_label(detection['predicted_disease'])}", h2))
    flow.append(_p(f"Model confidence: {detection['confidence'] * 100:.1f}%", body))
    if detection.get("prediction_status") == "needs_expert_confirmation":
        flow.append(_p("The model was not confident about this photo. Retake the photo or ask an agricultural expert to confirm.", body))
    flow.append(_p("This is a prediction from a photo, not a confirmed diagnosis.", small))

    if knowledge:
        healthy = detection["predicted_disease"] == "normal"
        if not knowledge.get("last_verified_at"):
            flow.append(_p("Reference notes below are still awaiting expert verification.", small))
        sections = [("About this result", "description")]
        if not healthy:
            sections += [("Common symptoms", "symptoms"), ("Possible causes", "causes")]
        for title, key in sections:
            if knowledge.get(key):
                flow += [_p(title, h2), _p(knowledge[key], body)]
        flow.append(_p("Management recommendations", h2))
        flow.append(_p(knowledge.get("verified_recommendations") or
                       "No verified treatment recommendation is on file. Consult your local agricultural officer or Krishi Vigyan Kendra.", body))
        if knowledge.get("prevention"):
            flow += [_p("Prevention", h2), _p(knowledge["prevention"], body)]
        if knowledge.get("source_name"):
            flow.append(_p(f"Source: {knowledge['source_name']} {knowledge.get('source_url') or ''}", small))

    doc.build(flow)
    return buf.getvalue()
