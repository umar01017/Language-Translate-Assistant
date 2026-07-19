# PolyVoice AI - Backend Start Script
Set-Location $PSScriptRoot

if (-not (Test-Path "venv\Scripts\python.exe")) {
    Write-Host "Creating virtual environment..."
    python -m venv venv
    & .\venv\Scripts\pip install -r requirements.txt
}

Write-Host "Starting PolyVoice AI Backend on http://localhost:8000"
& .\venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
