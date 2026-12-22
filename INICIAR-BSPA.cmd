@echo off
cd /d "%~dp0"
set MUNDO_UPDATE_CHECK=0
node dist/server/index.js
pause
