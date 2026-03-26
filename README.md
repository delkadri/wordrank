# WorldRank

WorldRank is a geography quiz game built around an interactive world map.

The repository contains:
- `frontend/`: React + Vite client
- `backend/`: Fastify + SQLite API for auth, progress, scores, and leaderboards

## Requirements

For local development:
- Node.js 22+
- npm

For containerized usage:
- Docker
- Docker Compose

## Run Locally

### 1. Start the backend

```powershell
cd backend
npm install
npm run db:init
npm run dev
```

Backend URL:
- `http://localhost:4000`

### 2. Start the frontend

```powershell
cd frontend
npm install
npm run dev
```

Frontend URL:
- `http://localhost:5173`

## Reset the Database

If you want to clear all user accounts, quiz attempts, and progress while keeping the seeded countries:

```powershell
cd backend
npm run db:reset
```

What this resets:
- users
- profile stats
- country progress
- quiz attempts

What this keeps:
- seeded countries

If you want a full reset from scratch, including recreating the SQLite file:

```powershell
cd backend
Remove-Item .\data\worldrank.sqlite -ErrorAction SilentlyContinue
npm run db:init
```

## Run with Docker

From the repository root:

```powershell
docker compose up --build
```

This starts:
- frontend on `http://localhost:8080`
- backend on `http://localhost:4000`

Notes:
- the frontend container serves the built app through `nginx`
- API requests are proxied from the frontend container to the backend container
- SQLite data is persisted in `backend/data/`

### Stop the containers

```powershell
docker compose down
```

### Reset user data with Docker

If the stack is already built and you want to wipe user data:

```powershell
docker compose run --rm backend npm run db:reset
```

If you want a completely fresh database:

```powershell
docker compose down
Remove-Item .\backend\data\worldrank.sqlite -ErrorAction SilentlyContinue
docker compose up --build
```

## Useful Commands

Frontend:

```powershell
cd frontend
npm run build
```

Backend:

```powershell
cd backend
npm run db:init
npm run db:reset
npm run start
```

## Default Ports

- Frontend local dev: `5173`
- Frontend Docker: `8080`
- Backend: `4000`

## Project Structure

```text
wordrank/
  frontend/
  backend/
  docker-compose.yml
```
