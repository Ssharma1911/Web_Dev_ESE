@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install Node.js, then run this file again.
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo npm was not found. Reinstall Node.js with npm included.
  pause
  exit /b 1
)

if not exist "server\.env" copy "server\.env.example" "server\.env" >nul

if not exist "server\node_modules\express\package.json" (
  echo Installing backend files. This may take a few minutes...
  pushd server
  call npm ci
  if errorlevel 1 goto install_failed
  popd
)

if not exist "client\node_modules\vite\package.json" (
  echo Installing website files. This may take a few minutes...
  pushd client
  call npm ci
  if errorlevel 1 goto install_failed
  popd
)

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0check-local-services.ps1"
if errorlevel 1 (
  echo Startup checks failed. Check the message above.
  pause
  exit /b 1
)

echo Starting FindIt. Keep both opened windows running.
start "FindIt Backend" /D "%~dp0server" cmd.exe /k "npm start"
start "FindIt Website" /D "%~dp0client" cmd.exe /k "npm run dev -- --host 127.0.0.1"
powershell -NoProfile -Command "Start-Sleep -Seconds 4; Start-Process 'http://localhost:5173'"
exit /b 0

:install_failed
echo Dependency installation failed. Check your internet connection and try again.
pause
exit /b 1
