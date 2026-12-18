@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js not found. Install LTS from https://nodejs.org & pause & exit /b)
if not exist node_modules (echo Installing... & call npm install --no-audit --no-fund)
start "" http://localhost:3000/
node server.js
pause
