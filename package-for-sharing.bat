@echo off
setlocal
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0package-for-sharing.ps1"
if errorlevel 1 (
  echo Could not create the shareable zip.
  pause
  exit /b 1
)
echo Send FindIt-share.zip to your friend.
pause
