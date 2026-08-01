@echo off
REM Starts the ABC Sourcing backend (Flask) and frontend dev server (Vite).
REM Backend: http://127.0.0.1:8000  Frontend: http://127.0.0.1:5173

cd /d "%~dp0backend"
start "ABC Backend" cmd /k ".venv\Scripts\activate && python run.py"

cd /d "%~dp0frontend"
start "ABC Frontend" cmd /k "npm run dev"

echo Started. Backend on 127.0.0.1:8000, frontend on 127.0.0.1:5173
pause
