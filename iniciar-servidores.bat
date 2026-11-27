@echo off
echo ===================================================
echo   Iniciando Backend y Frontend de Sisben App
echo ===================================================
echo.

set "PATH=C:\Program Files\nodejs;%PATH%"

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js no esta instalado o no se detecto en el PATH.
    echo Por favor instala Node.js desde https://nodejs.org/es y vuelve a intentar.
    echo.
    pause
    exit /b 1
)

echo Iniciando Backend en http://localhost:5001 ...
start "Backend Sisben (Puerto 5001)" cmd /k "cd /d "%~dp0backend" && npm run dev"

timeout /t 2 /nobreak >nul

echo Iniciando Frontend en http://localhost:3000 ...
start "Frontend Sisben (Puerto 3000)" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo.
echo ===================================================
echo   Servidores en ejecucion:
echo   - Backend API:  http://localhost:5001
echo   - Frontend App: http://localhost:3000
echo   - Base de Datos: SQLite (backend/database/sisben.db)
echo ===================================================
timeout /t 3 >nul
exit
