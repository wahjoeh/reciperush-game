@echo off
title Recipe Rush - server (tutup jendela ini untuk berhenti)
cd /d "%~dp0"
echo.
echo   RECIPE RUSH: Procedure Text
echo   Buka di browser:  http://localhost:8790
echo   (Jangan buka alamat http://[::]:8790 - itu tidak bisa dibuka di Windows.)
echo   Tutup jendela ini untuk menghentikan game.
echo.
start "" http://localhost:8790
where python >nul 2>nul
if %errorlevel%==0 (
  python -m http.server 8790 --bind 127.0.0.1
) else (
  py -m http.server 8790 --bind 127.0.0.1
)
pause
