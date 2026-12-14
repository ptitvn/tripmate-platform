@echo off
setlocal EnableDelayedExpansion
cd /d "%~dp0"
if exist ".env" (
  for /f "usebackq tokens=1,* delims==" %%A in (".env") do (
    set "LINE=%%A"
    if not "!LINE!"=="" if not "!LINE:~0,1!"=="#" (
      set "%%A=%%B"
    )
  )
)
cd /d "%~dp0backend"
for /d %%D in ("C:\Program Files\Java\jdk-2*") do set "JAVA_HOME=%%D"
set "MVN_CMD=mvn"
where mvn >nul 2>nul
if errorlevel 1 (
  for /f "delims=" %%F in ('dir /b /s "%USERPROFILE%\.m2\wrapper\dists\mvn.cmd" 2^>nul') do set "MVN_CMD=%%F"
)
if "%MVN_CMD%"=="mvn" (
  where mvn >nul 2>nul || (echo Maven not found. Open backend/pom.xml in IntelliJ or install Maven. & pause & exit /b 1)
)
echo Using JAVA_HOME=%JAVA_HOME%
call "%MVN_CMD%" spring-boot:run
pause
