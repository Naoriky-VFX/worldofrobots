@echo off
rem Mundo dos Robos (porta 4748), ligado sozinho com o Windows pelo atalho "Mundo dos Robos.vbs" na Inicializacao.
rem Dados em %USERPROFILE%\.mundo-dos-robos (separados do escritorio antigo da porta 4747).
rem Se cair, volta em 10 s; se ja estiver rodando, so espera.
cd /d "%~dp0"
set MUNDO_PORT=4748
set MUNDO_PUBLICO_PORTA=4749
set MUNDO_DATA_DIR=%USERPROFILE%\.mundo-dos-robos
set MUNDO_NO_OPEN=1
set MUNDO_RESTART_ON_EXIT=1
rem Endereco publico (ex.: set MUNDO_PUBLICO_URL=https://seu.site) fica em mundo-publico.local.bat, fora do GitHub.
if exist "%~dp0mundo-publico.local.bat" call "%~dp0mundo-publico.local.bat"
if not exist "%MUNDO_DATA_DIR%" mkdir "%MUNDO_DATA_DIR%"
:loop
netstat -ano | findstr /R /C:":4748 .*LISTENING" >nul && (timeout /t 30 /nobreak >nul & goto loop)
node dist/server/index.js >> "%MUNDO_DATA_DIR%\servidor.log" 2>&1
timeout /t 10 /nobreak >nul
goto loop
