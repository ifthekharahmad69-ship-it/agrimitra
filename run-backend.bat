@echo off
echo Starting AgriMitra AI Backend (FastAPI)...
cd /d "%~dp0backend"
python -m uvicorn app.main:app --reload --port 8000
pause
