@echo off
setlocal
cd /d "%~dp0"
docker info >nul 2>nul
if errorlevel 1 (
  echo [!] Docker Desktop chua bat. Hay mo Docker Desktop len truoc roi chay lai file nay.
  pause
  exit /b 1
)
echo Dang khoi dong ngam PostgreSQL + Backend + Frontend bang Docker...
docker compose up -d --build
if errorlevel 1 (
  echo [!] Co loi khi khoi dong Docker. Hay kiem tra xem cong 3000 hoac 8080 co dang bi chiem boi terminal cu khong ^(bam Ctrl+C tat terminal cu truoc^).
  pause
  exit /b 1
)
echo.
echo ====================================================================
echo [OK] TripMate da chay ngam thanh cong!
echo - Truy cap web tai: http://localhost:3000
echo - Bay gio ban co the DONG cua so nay va TAT HAN IDE/project, web van chay!
echo - Muon dung web ngam: chay file stop-docker.bat ^(hoac lenh: docker compose down^)
echo ====================================================================
pause
