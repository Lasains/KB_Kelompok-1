#!/bin/bash
# Script peluncur Academic Perceptron

echo "========================================================"
echo "   Academic Perceptron - Sistem Klasifikasi Beasiswa    "
echo "        UNM Teknik Komputer 2026 - Kelompok 1           "
echo "========================================================"

# Trap Ctrl+C to kill child processes
trap 'kill $(jobs -p) 2>/dev/null; exit' SIGINT SIGTERM EXIT

# 1. Start Backend FastAPI
echo "[1/2] Menjalankan Backend FastAPI (port 8000)..."
./venv/bin/python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!

# Wait for backend to be ready
sleep 2

# 2. Start Frontend Vite
echo "[2/2] Menjalankan Frontend Vite (port 5173)..."
cd app/frontend && npm run dev &
FRONTEND_PID=$!

echo ""
echo "Aplikasi aktif di:"
echo " -> Frontend UI : http://localhost:5173"
echo " -> Backend API: http://localhost:8000"
echo " -> API Docs   : http://localhost:8000/docs"
echo ""
echo "Tekan Ctrl+C untuk menghentikan seluruh layanan."

wait
