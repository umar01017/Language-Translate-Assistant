# PolyVoice AI

**Next-Generation Voice Translation Assistant** — A production-ready full-stack SaaS application powered by Groq AI, featuring real-time speech translation, 50+ languages, and enterprise-grade architecture.

![PolyVoice AI](https://img.shields.io/badge/AI-Groq-f55036?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge)
![FastAPI](https://img.shields.io/badge/FastAPI-Python-009688?style=for-the-badge)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge)

## Features

### Core Translation
- AI-powered text translation with 50+ languages
- Real-time live translation with debounced auto-translate
- Language auto-detection with confidence scores
- Translation styles: Formal, Casual, Business, Travel, Medical, Legal, Education, Slang, Emoji

### Voice & Speech
- Groq Whisper speech-to-text
- Voice recording with pause/resume/stop
- Live waveform visualization
- Text-to-speech playback via Web Speech API
- Audio download and GridFS storage

### AI Intelligence
- Tone & sentiment analysis
- Grammar correction & suggestions
- Alternative translations
- AI explanation of translation choices
- Synonyms, pronunciation guides, difficulty levels
- Offensive language detection
- Reading level estimation

### Unique Features
- **AI Conversation Mode** — Real-time bilingual WebSocket chat
- **Smart Meeting Translator** — Continuous conversation translation
- **AI Subtitle Generator** — Upload audio/video, export SRT
- **AI PDF Translator** — Upload and translate PDF documents
- **AI OCR** — Extract and translate text from images

### Platform
- JWT authentication (signup, login, forgot password, remember me)
- Translation history with search, filter, sort, favorites, CSV export
- Analytics dashboard with Chart.js visualizations
- User settings (theme, notifications, languages, voice)
- Premium SaaS UI with Framer Motion animations
- Dark/Light mode, accessibility (ARIA, keyboard shortcuts)
- Rate limiting, CORS, input validation

---

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | Next.js 15, TypeScript, TailwindCSS, Shadcn UI, Framer Motion, React Query, React Hook Form, Zod, Chart.js, WaveSurfer.js |
| **Backend** | Python, FastAPI, Pydantic, Uvicorn, WebSockets, JWT, Motor (MongoDB async) |
| **Database** | MongoDB (+ GridFS for audio) |
| **AI** | Groq API (Llama 3.3 70B + Whisper) |
| **Cache** | Redis (optional) |

---

## Project Structure

```
PolyVoice AI/
├── frontend/                 # Next.js 15 App Router
│   ├── app/                  # Pages (landing, auth, dashboard)
│   ├── components/           # UI, landing, dashboard, translator
│   ├── hooks/                # Custom React hooks
│   ├── lib/                  # Utils, constants, API client
│   ├── services/             # API service layer
│   └── types/                # TypeScript interfaces
├── backend/                  # FastAPI application
│   ├── app/
│   │   ├── api/              # (routers)
│   │   ├── core/             # Config, security
│   │   ├── database/         # MongoDB connection
│   │   ├── middleware/       # Auth, rate limiting
│   │   ├── routers/          # API route handlers
│   │   ├── schemas/          # Pydantic models
│   │   └── services/         # Business logic, Groq AI
│   ├── tests/                # Pytest tests
│   └── seed.py               # Database seed script
├── docker-compose.yml        # Full stack deployment
└── README.md
```

---

## Quick Start

### Prerequisites

- **Node.js** 20+
- **Python** 3.12+
- **MongoDB** 7+
- **Groq API Key** — Get one at [console.groq.com](https://console.groq.com)

### 1. Clone & Configure

```bash
git clone <repository-url>
cd "Language Translate Assistant"
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate
# Activate (macOS/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
copy .env.example .env   # Windows
# cp .env.example .env   # macOS/Linux

# Edit .env and set your GROQ_API_KEY
```

**Backend `.env` variables:**

```env
SECRET_KEY=your-secure-random-string
GROQ_API_KEY=your-groq-api-key
MONGODB_URL=mongodb://localhost:27017
MONGODB_DB=polyvoice_ai
CORS_ORIGINS=http://localhost:3000
```

```bash
# Start MongoDB (if not running)
# Then seed the database
python seed.py

# Run the API server (must use venv Python — NOT global uvicorn)
.\venv\Scripts\Activate.ps1
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Or use the helper script (Windows)
# start.bat
# .\start.ps1
```

**Important (Windows):** If you see `ModuleNotFoundError: No module named 'pydantic_settings'`, you are running the global Python instead of the project venv. Always activate the venv first, or use `python -m uvicorn` from inside `venv\Scripts\activate`.

API docs available at: **http://localhost:8000/api/docs**

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
copy .env.example .env.local   # Windows
# cp .env.example .env.local   # macOS/Linux

# Start development server
npm run dev
```

App available at: **http://localhost:3000**

### 4. Demo Credentials

After running `seed.py`:

| Email | Password |
|-------|----------|
| demo@polyvoice.ai | demo12345 |
| admin@polyvoice.ai | admin12345 |

---

## Docker Deployment

```bash
# Set your Groq API key
set GROQ_API_KEY=your-key-here        # Windows
# export GROQ_API_KEY=your-key-here   # macOS/Linux

# Start all services
docker-compose up -d

# Seed the database
docker-compose exec backend python seed.py
```

Services:
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8000
- **MongoDB:** localhost:27017
- **Redis:** localhost:6379

---

## API Documentation

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login (supports remember_me) |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Reset password with token |
| GET | `/api/auth/me` | Get current user profile |
| PUT | `/api/auth/me` | Update profile |
| PUT | `/api/auth/password` | Change password |

### Translation

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/translate` | Translate text with AI insights |
| POST | `/api/detect-language` | Detect language |
| POST | `/api/analyze` | Full AI linguistic analysis |
| POST | `/api/grammar` | Grammar correction |
| POST | `/api/summarize` | Text summarization |
| POST | `/api/conversation` | Conversation mode translate |

### Speech & Media

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/speech-to-text` | Groq Whisper transcription |
| POST | `/api/text-to-speech` | TTS metadata |
| POST | `/api/subtitles` | Generate & translate subtitles |
| POST | `/api/ocr` | OCR + translate image |
| POST | `/api/translate-pdf` | Translate PDF document |

### History & Analytics

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/history` | List translations (search/filter/sort) |
| POST | `/api/history` | Save translation |
| DELETE | `/api/history/{id}` | Delete translation |
| PUT | `/api/history/{id}/favorite` | Toggle favorite |
| GET | `/api/history/export/csv` | Export CSV |
| GET | `/api/analytics` | Usage analytics |

### WebSocket

| Endpoint | Description |
|----------|-------------|
| `/ws/conversation/{room_id}` | Real-time bilingual conversation |
| `/ws/meeting/{room_id}` | Continuous meeting translation |

---

## Testing

### Backend Tests

```bash
cd backend
pytest tests/ -v
```

### Frontend Lint

```bash
cd frontend
npm run lint
```

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl/Cmd + Enter` | Translate |
| `Ctrl/Cmd + Shift + C` | Copy translation |
| `Ctrl/Cmd + L` | Swap languages |
| `Ctrl/Cmd + Z` | Undo text change |

---

## Security

- JWT authentication with bcrypt password hashing
- Rate limiting (SlowAPI)
- CORS configuration
- Input validation (Pydantic + Zod)
- File upload size limits
- Protected dashboard routes

---

## License

MIT License — See LICENSE file for details.

---

Built with ❤️ using Groq AI, Next.js, and FastAPI.
