@echo off
title NeoCalc IESS - Servidor Local
echo ==================================================
echo   Iniciando el Servidor de NeoCalc IESS...
echo ==================================================
node server.js
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Hubo un problema al iniciar el servidor.
    echo Asegurate de tener Node.js instalado y el puerto 8000 libre.
    echo.
    pause
)
