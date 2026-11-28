@echo off
echo ========================================================
echo    SIKAP-Beasiswa - Sistem Klasifikasi Penerima Beasiswa  
echo         UNM Teknik Komputer 2026 - Kelompok 1           
echo ========================================================

echo [1/2] Menjalankan Backend FastAPI (port 8000)...
start "Backend FastAPI" cmd /k "venv\Scripts\activate && python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

timeout /t 3 /nobreak >nul

echo [2/2] Menjalankan Frontend Vite (port 5173)...
start "Frontend Vite" cmd /k "cd app\frontend && npm run dev"

echo.
echo Aplikasi sedang dibuka:
echo  - Frontend: http://localhost:5173
echo  - Backend : http://localhost:8000
echo.
pause
