@echo off
cd /d "%~dp0"
if not exist "venv\Scripts\python.exe" (
    echo Creating virtual environment...
    python -m venv venv
    call venv\Scripts\activate.bat
    pip install -r requirements.txt
) else (
    call venv\Scripts\activate.bat
)
echo Starting PolyVoice AI Backend on http://localhost:8000
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
