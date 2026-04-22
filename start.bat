@echo off
title Court of Appeal - ITSM System
echo.
echo ================================================
echo   Court of Appeal IT Service Management System
echo ================================================
echo.

:: Check if node is installed
where node >nul 2>&1
if %errorlevel% neq 0 (
  echo [ERROR] Node.js is not installed.
  echo Please install Node.js from https://nodejs.org
  pause
  exit /b 1
)

echo [1/3] Checking Node.js version...
node -v

:: Check if .env.local exists
if not exist ".env.local" (
  echo.
  echo [WARNING] .env.local not found!
  echo Please copy .env.example to .env.local and fill in your Supabase credentials.
  echo.
  pause
  exit /b 1
)

:: Install dependencies if node_modules doesn't exist
if not exist "node_modules" (
  echo.
  echo [2/3] Installing dependencies (first run only)...
  call npm install
  if %errorlevel% neq 0 (
    echo [ERROR] npm install failed.
    pause
    exit /b 1
  )
) else (
  echo [2/3] Dependencies already installed. Skipping...
)

echo.
echo [3/3] Starting development server...
echo.
echo The app will be available at: http://localhost:3000
echo Press Ctrl+C to stop the server.
echo.

:: Open browser after a short delay
start "" cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:3000"

:: Start the dev server
call npm run dev

pause
