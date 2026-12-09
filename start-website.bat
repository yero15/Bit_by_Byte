@echo off
cd /d "%~dp0"
where py >nul 2>nul
if not errorlevel 1 (
  start "Bit by Byte local web server" cmd /k py -m http.server 8000 --bind 127.0.0.1
) else (
  where python >nul 2>nul
  if not errorlevel 1 (
    start "Bit by Byte local web server" cmd /k python -m http.server 8000 --bind 127.0.0.1
  ) else (
    echo Python was not found. Install Python or start a local web server in this folder.
    pause
    exit /b 1
  )
)
timeout /t 2 /nobreak >nul
start "" http://127.0.0.1:8000/pages/index.html?resume=1
