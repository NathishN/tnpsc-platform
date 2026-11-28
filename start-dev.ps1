# TNPSC Academy Unified Development Runner
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   TNPSC ACADEMY - AI-POWERED GROUP 4 PREP PLATFORM       " -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Start Backend in separate window
Write-Host "Starting FastAPI Backend on http://127.0.0.1:8000..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; python -m uvicorn app.main:app --reload --port 8000"

# 2. Start Frontend in this window
Write-Host "Starting Vite React Frontend on http://localhost:5173..." -ForegroundColor Green
cd frontend
npm run dev
