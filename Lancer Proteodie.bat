@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 20 ou plus recent est necessaire pour ce lanceur.
  echo Vous pouvez aussi ouvrir dist\Proteodie_Studio.html dans votre navigateur.
  pause
  exit /b 1
)
set PROTEODIE_PORT=4178
start "" "http://127.0.0.1:4178/"
node server.mjs
pause
