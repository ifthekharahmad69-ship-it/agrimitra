# Setup

## 1. Supabase
1. Create a project at supabase.com.
2. In the SQL editor run, in order: `database/schema.sql`, `database/policies.sql`, `database/seed_disease_knowledge.sql`.
3. Authentication > Providers: keep Email enabled. Authentication > URL configuration: add your site URL and `http://localhost:3000/reset-password` and `/dashboard` as redirect URLs.
4. Copy from Project Settings > API: project URL, anon key, service-role key.

## 2. Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # fill in values
# place your trained checkpoint at backend/ml_models/efficientnet_b0_rice.pth
uvicorn app.main:app --reload --port 8000
```
Check `http://localhost:8000/health`: `model_loaded` must be `true`. If it is `false` the checkpoint is missing or did not load; read the server log.

Checkpoint formats accepted: a plain `state_dict`; a dict with `model_state_dict`, `state_dict` or `model`; or a whole pickled `nn.Module`. If the dict has `class_names`, those are used. Otherwise the alphabetical order from `app/ml/class_names.py` is assumed: confirm it matches your training label order.

Required keys: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (auth, data, storage), `GROQ_API_KEY` and `GROQ_MODEL` (assistant), `SARVAM_API_KEY` (voice). Missing keys disable only that feature and return a clear 503.

## 3. Frontend
```bash
cd frontend
cp .env.local.example .env.local   # fill in values
npm install
npm run dev                        # http://localhost:3000
```

## 4. Deploy
- Frontend on Vercel: root directory `frontend`, set the three `NEXT_PUBLIC_*` variables.
- Backend on Render: root `backend`, build `pip install -r requirements.txt`, start `uvicorn app.main:app --host 0.0.0.0 --port $PORT`. Set all `.env` values. Set `ALLOWED_ORIGINS` to your Vercel URL. The checkpoint is git-ignored: upload it as a Render disk or fetch it at build time from private storage. PyTorch needs a plan with enough memory; use the CPU wheel if size is a problem.
- Then set `NEXT_PUBLIC_API_URL` to the Render URL.

## 5. Fill in verified knowledge
Edit `disease_knowledge` rows from a cited source: set `verified_recommendations`, `source_name`, `source_url`, `last_verified_at`. Until `last_verified_at` is set, the app labels the entry as unverified. The assistant is instructed to name chemicals or doses only if they appear in this table.
