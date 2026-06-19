# Voz — Spanish to English Translation

A premium real-time translation app with cultural and slang awareness. Speak Spanish, get natural English — idioms, regional expressions, and tone included.

## Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Backend:** Node.js, Express, TypeScript
- **Speech-to-text:** OpenAI Whisper API
- **Translation:** Anthropic Claude API

## Quick start

### 1. Backend

```bash
cd backend
cp .env.example .env
# Add your OPENAI_API_KEY and ANTHROPIC_API_KEY
npm install
npm run dev
```

Server runs at `http://localhost:3001`.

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
| `OPENAI_API_KEY` | OpenAI API key for Whisper |
| `ANTHROPIC_API_KEY` | Anthropic API key for Claude |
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
    services/     # Whisper, Claude, pipeline logic
    types/        # Shared TypeScript interfaces

frontend/
  src/
    api/          # HTTP client
    components/   # UI components
    hooks/        # Audio recording hook
    types/        # Shared TypeScript interfaces
```

## License

Private — all rights reserved.
