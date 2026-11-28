@echo off
echo ========================================
echo    Starting AgriMitra AI Application
echo ========================================
echo.
start "AgriMitra Backend (FastAPI)" cmd /k "%~dp0run-backend.bat"
start "AgriMitra Frontend (Next.js)" cmd /k "%~dp0run-frontend.bat"
echo Backend starting at http://localhost:8000
echo Frontend starting at http://localhost:3000
echo.
pause
