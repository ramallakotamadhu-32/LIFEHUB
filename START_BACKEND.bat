@echo off
cd /d "%~dp0"
title LIFEHUB Backend
echo Starting LIFEHUB backend...
where py >nul 2>nul
if errorlevel 1 (
  echo Python Launcher (py) was not found. Install Python and enable the Python Launcher.
  pause
  exit /b 1
)
if not exist database mkdir database
py -c "import flask, flask_cors, dotenv" 2>nul
if errorlevel 1 (
  echo Installing Python dependencies...
  py -m pip install -r requirements.txt
  if errorlevel 1 (
    echo Dependency installation failed.
    pause
    exit /b 1
  )
)
py database.py
if errorlevel 1 (
  echo Database initialization failed.
  pause
  exit /b 1
)
echo.
echo Backend: http://127.0.0.1:5000
py app.py
pause
