@echo off
cd /d "%~dp0"
set HABBLAUD_WORLD=0
set HABBLAUD_UPDATE_CHECK=0
node dist/server/index.js
pause
