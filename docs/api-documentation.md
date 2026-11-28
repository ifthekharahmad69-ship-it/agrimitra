# API reference

Base URL: `http://localhost:8000`. Errors are always `{"success": false, "error": "message"}`.
Authenticated routes need `Authorization: Bearer <Supabase access token>`; the backend verifies it with Supabase Auth.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/health` | no | Status and `model_loaded` |
| POST | `/api/predict` | optional | Predict from an image (multipart: `file`, optional `save`, `crop_id`). `save=true` requires auth and stores the image and result |
| POST | `/api/assistant/chat` | yes | `{message, language, conversation_id?, detection_id?}` |
| POST | `/api/assistant/voice` | yes | multipart: `audio` (WAV), `language`, optional ids. Returns transcript, reply, base64 WAV chunks |
| GET | `/api/farmer/profile` | yes | Read profile |
| PUT | `/api/farmer/profile` | yes | Update `full_name`, `phone`, `location`, `preferred_language` |
| GET | `/api/detections` | yes | Your saved detections (newest first, max 50) with signed image URLs |
| GET | `/api/detections/{id}` | yes | One detection with its knowledge entry |
| POST | `/api/reports` | yes | `{detection_id}`: builds a PDF, returns `{report_id, report_url}` (signed link, 1 hour) |

## POST /api/predict response
```json
{
  "success": true,
  "predicted_disease": "blast",
  "confidence": 0.94,
  "top_predictions": [{"disease": "blast", "confidence": 0.94}],
  "requires_expert_confirmation": false,
  "disclaimer": "...",
  "detection_id": null,
  "knowledge": null
}
```
`confidence` is the softmax probability from the loaded model. `requires_expert_confirmation` is true below `CONFIDENCE_THRESHOLD` (default 0.70).

## Limits
Images: JPEG/PNG/WebP, 5 MB, magic bytes checked. Audio: WAV, 10 MB. Rate limits per IP: predict 20/min, chat 30/min, voice 10/min, reports 10/min.

## Security notes
The backend uses the Supabase service-role key, which bypasses Row Level Security, so every query filters by the verified user id. RLS still protects direct browser access (crops use it). The key never reaches the frontend.
