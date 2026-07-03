# CLAUDE.md - Ambient Project Guidelines

## Repository Overview
Vite 6 + React 19 (TypeScript) + Express 4 SPA.
Obsidian dark theme (#0B0F19/#020202) with champagne-gold accents (#CBA56A).
Flat file structure: src/components/, src/data/, src/types/ (plus src/hooks/, src/safety/, src/bridge/, src/api/).
Navigation uses full-screen overlay state switches in App.tsx (No React Router).

## Technology Stack & Constraints
- Frontend: Tailwind CSS, Framer Motion (v12), Lucide React.
- Audio: Browser-native Web Audio API & WebRTC (No high-latency WebSockets for live voice).
- Core STT/Translation: Groq Whisper (cloud) + Anthropic Claude (server-side keys only).

## Development Workflow
- Build: `npm run build`
- Dev: `npm run dev`
- We enforce Spec-Driven Development: Always require Claude to output a step-by-step Task Plan under `docs/plans/` and wait for human approval before generating code.
