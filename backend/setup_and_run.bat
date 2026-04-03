@echo off
echo ================================================
echo   AI Ticketing System - Windows Setup
echo ================================================

echo.
echo [1/4] Creating Python virtual environment...
python -m venv venv
if errorlevel 1 (echo ERROR: Python not found. Install from python.org & pause & exit /b 1)

echo.
echo [2/4] Installing Python packages...
call venv\Scripts\activate.bat
python -m pip install --upgrade pip
pip install -r requirements.txt
if errorlevel 1 (echo ERROR: pip install failed & pause & exit /b 1)

echo.
echo [3/4] Setting up .env file...
if not exist .env (
    copy .env.example .env
    echo IMPORTANT: Open backend\.env and paste your Anthropic API key!
    notepad .env
)

echo.
echo [4/4] Seeding database with employees...
python seed_data.py

echo.
echo ================================================
echo   Backend ready! Starting server...
echo   API docs: http://localhost:8000/docs
echo ================================================
uvicorn main:app --reload --port 8000
