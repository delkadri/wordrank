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
Copy-Item .env.example .env
npm install
npm run db:init
npm run dev
```

Backend URL:
- `http://localhost:4000`

### 2. Start the frontend

```powershell
cd frontend
Copy-Item .env.example .env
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
Copy-Item .env.example .env
docker compose up --build
```

Notes:
- the frontend container serves the built app through `nginx`
- API requests are proxied from the frontend container to the backend container
- SQLite data is persisted in `backend/data/`
- this compose file is primarily intended for reverse-proxy platforms such as Coolify
- for local usage, prefer the local run commands above unless you add your own host port mapping for the frontend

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

## Deploy on Coolify

The Docker stack is ready for a single public domain where:
- `frontend` serves the app
- `frontend` proxies `/api` to `backend`
- `backend` stays internal

For this project, use:
- `https://wordquiz.delkadri.com`

Recommended Coolify setup:
1. Deploy the repository as a Docker Compose application.
2. Attach the public domain to the `frontend` service.
3. Keep the `backend` service private/internal.
4. Create a root `.env` file in Coolify with:

```env
APP_DOMAIN=https://wordquiz.delkadri.com
JWT_SECRET=replace-with-a-long-random-secret
```

Production behavior already handled in code:
- on a non-localhost domain, the frontend automatically uses same-origin API calls
- `nginx` proxies `/api` to the backend container
- auth cookies automatically become `secure` when `FRONTEND_ORIGIN` is `https`
- Fastify trusts the reverse proxy, which is important behind Coolify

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
- Backend: `4000`

## Project Structure

```text
wordrank/
  frontend/
  backend/
  docker-compose.yml
```
