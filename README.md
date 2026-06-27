# Ambient — Spanish to English Translation

A premium real-time translation app with cultural and slang awareness. Speak Spanish, get natural English — idioms, regional expressions, and tone included.

## Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Backend:** Node.js, Express, TypeScript
- **Speech-to-text:** [Groq](https://console.groq.com) cloud STT (`whisper-large-v3-turbo`, OpenAI-compatible)
- **Translation:** Anthropic Claude API

### How the pipeline works

The backend receives an audio upload, sends it to Groq's transcription API
(`whisper-large-v3-turbo`, fixed to Spanish), gets Spanish text back, then passes
that text to Claude for a culturally-aware English translation. Both API keys live
server-side only and are never exposed to the browser. The `/api/transcribe`
endpoint returns transcription alone; `/api/translate` runs the full pipeline.

## Quick start

### Prerequisites

- **Node.js** 18+
- A **Groq API key** ([console.groq.com](https://console.groq.com)) and an
  **Anthropic API key** ([console.anthropic.com](https://console.anthropic.com))

### 1. Backend

```bash
cd backend
cp .env.example .env
# Set GROQ_API_KEY and ANTHROPIC_API_KEY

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
| `CORS_ORIGIN` | Comma-separated allowed frontend origins |
| `CORS_ALLOW_VERCEL_PREVIEWS` | Allow `*.vercel.app` origins: `true`/`false` (default: `false`) |
| `STT_PROVIDER` | Cloud STT backend: `groq` (default) or `openai` |
| `GROQ_API_KEY` | Groq API key (**required** when `STT_PROVIDER=groq`) |
| `GROQ_STT_MODEL` | Groq STT model (default: `whisper-large-v3-turbo`) |
| `OPENAI_API_KEY` | OpenAI API key (**required** when `STT_PROVIDER=openai`) |
| `OPENAI_STT_MODEL` | OpenAI STT model (default: `whisper-1`) |
| `WHISPER_LANGUAGE` | Source language (default: `es`) |
| `ANTHROPIC_API_KEY` | Anthropic API key for Claude (**required**) |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window (default: 15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window (default: 30) |

### Frontend (`frontend/.env`)

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend base URL. Empty for the local dev proxy; set to the deployed backend URL in production. |

## API

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check |
| `POST` | `/api/transcribe` | Upload audio → raw Spanish transcription only (`multipart/form-data`, field: `audio`) |
| `POST` | `/api/translate` | Upload audio → full pipeline: transcription + cultural English translation (`multipart/form-data`, field: `audio`) |

`/api/transcribe` exposes the speech-to-text layer on its own so it can be tested
in isolation; `/api/translate` runs the complete Groq → Claude pipeline.

## Deployment

Frontend (static) and backend (Node server) deploy separately:

**Backend → a Node host** (Render, Railway, Fly, etc.):
- Build command: `npm install && npm run build`
- Start command: `npm start`
- Env vars: `GROQ_API_KEY` (or `OPENAI_API_KEY` with `STT_PROVIDER=openai`), `ANTHROPIC_API_KEY`, `CORS_ORIGIN` (your frontend URL),
  optionally `CORS_ALLOW_VERCEL_PREVIEWS=true`, `NODE_ENV=production`.

**Frontend → Vercel:**
- Root directory: `frontend`. Vercel auto-detects Vite (build `npm run build`, output `dist`).
- Env var: `VITE_API_URL` = your deployed backend URL (e.g. `https://ambient-api.onrender.com`).

Set the backend's `CORS_ORIGIN` to the deployed frontend origin so the browser can
call the API. Both API keys stay on the backend only.

## Project structure

```
backend/
  src/
    config/       # Environment & multer config
    controllers/  # Request handlers (thin)
    middleware/   # Error handling, rate limiting, validation
    routes/       # Route definitions
    services/     # Groq STT client, Claude translation, pipeline orchestration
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
