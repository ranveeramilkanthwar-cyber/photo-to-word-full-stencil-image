@echo off
cd /d "%~dp0"
title LetterStencil Studio

if not exist "node_modules" (
  echo Installing dependencies...
  call npm install
)

echo Starting LetterStencil Studio...
echo Localhost URL: http://localhost:5173/
echo Close this window when you want to stop the server.
echo.

call npx vite --port 5173 --open
pause
