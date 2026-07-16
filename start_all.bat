@echo off
title EWM Issue Tracker - Full Stack
echo ============================================
echo  EWM Issue Tracker - Starting All Services
echo ============================================
echo.
echo [1/2] Launching Django Backend (port 8000)...
start "Backend - Django" cmd /k "cd /d %~dp0 && call venv\Scripts\activate.bat && python manage.py runserver 8000"
timeout /t 2 /nobreak > nul

echo [2/2] Launching React Frontend (port 5173)...
start "Frontend - React" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ============================================
echo  Both servers are starting.
echo  Backend:  http://localhost:8000
echo  Frontend: http://localhost:5173
echo  Admin:    http://localhost:8000/admin
echo  Login:    admin / admin1234
echo ============================================
pause
