# WorldRank

WorldRank currently includes:
- `frontend/`: the React + Vite MVP
- `backend/`: a minimal Fastify + SQLite API for auth, progress, score persistence, and leaderboards

## Backend Quick Start

```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run db:init
npm run dev
```

The backend starts on `http://localhost:4000` by default.

## Frontend Quick Start

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

The frontend starts on `http://localhost:5173` by default.
