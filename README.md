# Hackathon Starter

A lightweight, production-grade full-stack starter workspace for rapid AI hackathon development.

## Stack

- **Frontend (`frontend/`)**: React 19, TypeScript, Vite, Tailwind CSS v4, shadcn/ui conventions, Lucide icons, Motion (`motion/react`), Vitest, ESLint.
- **Backend (`backend/`, optional)**: Reserved for Python / FastAPI + SQLite or Supabase PostgreSQL when a server is needed. No backend packages are pre-installed.

## Quick Start (Frontend)

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

## Verification Commands

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Environment Variables

- Never commit `.env` or `.env.local` files.
- Only prefix variables with `VITE_` in `frontend/` if they are safe to expose to the browser.
- Keep API keys, database URLs, and service secrets strictly on the backend (`backend/.env`).
