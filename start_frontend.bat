@echo off
title EWM Issue Tracker - Frontend
echo ============================================
echo  Starting React Frontend on http://localhost:5173
echo ============================================
cd /d "%~dp0frontend"
npm run dev
pause
