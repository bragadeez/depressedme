@echo off
echo ===================================================
echo   DepressedMe - Launching Local Development Servers
echo ===================================================

echo.
echo [1/2] Starting Flask Backend API on http://localhost:5000...
start "DepressedMe Backend API" cmd /k "cd backend && .venv\Scripts\python app.py"

echo.
echo [2/2] Starting React (Vite) Frontend Dev Server...
start "DepressedMe Frontend Dev" cmd /k "cd frontend && npm run dev"

echo.
echo ===================================================
echo Done! Both servers are starting in separate windows.
echo ===================================================
pause
