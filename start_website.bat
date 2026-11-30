@echo off
title Om Thadkar - Charcoal Artist Portfolio
color 0F
cd /d "%~dp0"

echo ==========================================================
echo   OM THADKAR - PROFESSIONAL CHARCOAL ARTIST PORTFOLIO
echo ==========================================================
echo.
echo [1/3] Checking Node.js installation...
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not found or not in PATH!
    echo Please download and install Node.js from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo [2/3] Checking Database Status...
echo Automatic Dual-Mode Database active:
echo - If MySQL is running in XAMPP, it connects to MySQL.
echo - Otherwise, it automatically runs seamlessly on local SQLite!
echo.
echo [3/3] Launching Node.js Server on Port 5001...
echo.
echo   - Public Website : http://localhost:5001
echo   - Gallery        : http://localhost:5001/gallery
echo   - Exhibitions    : http://localhost:5001/exhibition
echo   - About Artist   : http://localhost:5001/about
echo   - Admin Panel    : http://localhost:5001/admin (User: admin / Pass: admin123)
echo.
echo ==========================================================
echo Press Ctrl + C anytime in this window to stop the server.
echo ==========================================================
echo.

start "" "http://localhost:5001"
npm start

pause
