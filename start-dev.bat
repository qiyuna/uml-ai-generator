@echo off
cd /d "%~dp0"

if not exist ".env.local" (
  echo Please copy .env.example to .env.local and set DEEPSEEK_API_KEY first.
  pause
  exit /b 1
)

npm.cmd run dev
pause
