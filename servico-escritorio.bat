@echo off
rem Escritorio dos robos do BSPA (porta 4747), ligado sozinho com o Windows pelo atalho na Inicializacao.
rem Publicado so para assistir em https://bspa.programer.site (Caddy). Se cair, volta em 10 s; se ja estiver rodando, so espera.
cd /d "%~dp0"
set HABBLAUD_WORLD=0
set HABBLAUD_UPDATE_CHECK=0
:loop
netstat -ano | findstr /R /C:":4747 .*LISTENING" >nul && (timeout /t 30 /nobreak >nul & goto loop)
node dist/server/index.js >> ..\servidor.log 2>&1
timeout /t 10 /nobreak >nul
goto loop
