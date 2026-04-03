@echo off
echo ================================================
echo   AI Ticketing System - Frontend Setup
echo ================================================

echo.
echo [1/3] Installing Node packages...
call npm install
if errorlevel 1 (echo ERROR: npm install failed. Install Node.js from nodejs.org & pause & exit /b 1)

echo.
echo [2/3] Setting up .env file...
if not exist .env (
    copy .env.example .env
    echo .env created. Default points to http://localhost:8000
)

echo.
echo [3/3] Starting dev server...
echo ================================================
echo   Frontend: http://localhost:5173
echo   Make sure backend is running on port 8000!
echo ================================================
npm run dev
