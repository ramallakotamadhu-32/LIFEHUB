
@echo off
title LIFEHUB Frontend

cd /d "%~dp0"

if not exist "frontend" (
  echo Error: frontend folder was not found at "%~dp0frontend".
  pause
  exit /b 1
)

where py >nul 2>nul
if not errorlevel 1 (
  set "PYTHON_CMD=py"
) else (
  where python >nul 2>nul
  if not errorlevel 1 (
    set "PYTHON_CMD=python"
  ) else (
    echo Error: Python was not found. Install Python and enable its PATH.
    pause
    exit /b 1
  )
)

echo Starting LIFEHUB frontend...
echo.
echo Open http://127.0.0.1:5500/ in Chrome.
echo.

%PYTHON_CMD% -m http.server 5500 --bind 127.0.0.1 --directory frontend

pause
