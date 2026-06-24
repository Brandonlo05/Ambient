# Ambient — Spanish to English Translation

A premium real-time translation app with cultural and slang awareness. Speak Spanish, get natural English — idioms, regional expressions, and tone included.

## Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Backend:** Node.js, Express, TypeScript
- **Speech-to-text:** Local [openai-whisper](https://github.com/openai/whisper) (`turbo` model) — runs offline, no API key
- **Translation:** Anthropic Claude API

### How speech-to-text works

Transcription runs entirely on this machine. The backend spawns a persistent
Python worker ([`backend/python/whisper_worker.py`](backend/python/whisper_worker.py))
that loads the Whisper `turbo` model once and stays resident. Node talks to it
over a line-delimited JSON protocol on stdio, sending a temp audio file path and
getting Spanish text back. Whisper transcribes Spanish→Spanish only; Claude then
turns that text into culturally-aware English. **No audio ever leaves the machine
for transcription.**

## Quick start

### Prerequisites

- **Node.js** 18+
- **Python** 3.9+ with the `openai-whisper` package (see backend setup)
- **ffmpeg** on `PATH` (or set `FFMPEG_DIR`) — Whisper uses it to decode audio

### 1. Backend

```bash
cd backend
cp .env.example .env
# Add your ANTHROPIC_API_KEY (the only key required)

# JS deps
npm install

# Python deps for local Whisper (one-time)
python3 -m venv .venv
./.venv/bin/python -m pip install -U openai-whisper

npm run dev
```

Server runs at `http://localhost:3001`. On first start it loads the `turbo`
model (downloading ~1.5 GB the very first time) in the background.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173` (proxies API calls to the backend).

## Environment variables

### Backend (`backend/.env`)

| Variable | Description |
|---|---|
| `PORT` | Server port (default: 3001) |
| `CORS_ORIGIN` | Allowed frontend origin |
| `ANTHROPIC_API_KEY` | Anthropic API key for Claude (**required**) |
| `WHISPER_MODEL` | Local Whisper model size (default: `turbo`) |
| `WHISPER_LANGUAGE` | Source language (default: `es`) |
| `FFMPEG_DIR` | Dir containing `ffmpeg` (blank → `~/.local/bin`) |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window (default: 15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window (default: 30) |

### Frontend (`frontend/.env`)

| Variable | Description |
|---|---|
| `VITE_API_URL` | API base URL (leave empty for dev proxy) |

## API

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check |
| `POST` | `/api/transcribe` | Upload audio → raw Spanish transcription only (`multipart/form-data`, field: `audio`) |
| `POST` | `/api/translate` | Upload audio → full pipeline: transcription + cultural English translation (`multipart/form-data`, field: `audio`) |

`/api/transcribe` exposes the speech-to-text layer on its own so it can be tested
in isolation; `/api/translate` runs the complete Whisper → Claude pipeline.

## Project structure

```
backend/
  src/
    config/       # Environment & multer config
    controllers/  # Request handlers (thin)
    middleware/   # Error handling, rate limiting, validation
    routes/       # Route definitions
    services/     # Local Whisper worker client, Claude, pipeline logic
    types/        # Shared TypeScript interfaces
  python/         # Persistent local Whisper worker (whisper_worker.py)
  .venv/          # Python virtualenv with openai-whisper (gitignored)

frontend/
  src/
    api/          # HTTP client
    components/   # UI components
    hooks/        # Audio recording hook
    types/        # Shared TypeScript interfaces
```

## License

Private — all rights reserved.
