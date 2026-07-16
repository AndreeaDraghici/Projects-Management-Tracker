@echo off
title EWM Issue Tracker - Backend
echo ============================================
echo  Starting Django Backend on http://localhost:8000
echo ============================================
cd /d "%~dp0"
call venv\Scripts\activate.bat
python manage.py runserver 8000
pause
