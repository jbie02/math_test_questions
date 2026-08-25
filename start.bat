@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Starting Math Question Bank System...
npm run dev
pause
