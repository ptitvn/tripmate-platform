@echo off
cd /d "%~dp0"
echo Dang tat cac container chay ngam cua TripMate...
docker compose down
echo [OK] Da dung TripMate tren Docker ^(du lieu database van duoc giu an toan^).
pause
