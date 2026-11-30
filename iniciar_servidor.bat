@echo off
chcp 65001 >nul
title NeoCalc - Servidor Local
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] No se encontro Node.js en el sistema (PATH).
    echo Instala Node.js desde https://nodejs.org/ e intentalo de nuevo.
    pause
    exit /b 1
)

echo Iniciando servidor local de NeoCalc...
node server.js
pause
