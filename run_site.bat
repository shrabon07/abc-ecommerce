@echo off
REM Production-style single server: builds the frontend into frontend\dist,
REM then runs the Flask backend which also serves the built site.
REM Open http://127.0.0.1:8000

cd /d "%~dp0frontend"
call npm run build

cd /d "%~dp0backend"
start "ABC Sourcing (single server)" cmd /k ".venv\Scripts\activate && python run.py"

echo Site running at http://127.0.0.1:8000
pause
