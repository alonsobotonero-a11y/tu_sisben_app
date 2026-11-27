@echo off
echo ===================================================
echo   Instalando dependencias de Sisben App (Node.js)
echo ===================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js no esta instalado o no se detecto en el PATH.
    echo Por favor termina de instalar Node.js desde https://nodejs.org/es y reinicia la terminal.
    echo.
    pause
    exit /b 1
)

echo [1/2] Instalando dependencias del Backend...
cd /d "%~dp0backend"
call npm install

echo.
echo [2/2] Instalando dependencias del Frontend...
cd /d "%~dp0frontend"
call npm install

echo.
echo ===================================================
echo   ^!Instalacion completada con exito^!
echo   Ahora puedes hacer doble clic en 'iniciar-servidores.bat'
echo ===================================================
pause
