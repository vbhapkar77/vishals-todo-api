# Vishal's Todo API

Express + Neon Postgres backend. The "classic" two-tier counterpart to the
Vercel-serverless version. Deployed to Render's free tier.

## Endpoints

| Method | Path | Body |
|---|---|---|
| `GET` | `/` | service info |
| `GET` | `/health` | `{ ok: true, time }` |
| `GET` | `/api/todos` | list all |
| `POST` | `/api/todos` | `{ text }` |
| `PATCH` | `/api/todos/:id` | `{ done }` |
| `DELETE` | `/api/todos/:id` | — |

## Run locally

```bash
npm install
export DATABASE_URL="postgresql://..."   # same Neon string as Pattern A
npm run dev
# server on http://localhost:3000
```

## Deploy (Render)

1. Connect this repo on render.com → New Web Service
2. Build command: `npm install`
3. Start command: `node server.js`
4. Env var: `DATABASE_URL`
5. Plan: Free

Free tier sleeps after 15 min of inactivity. Use a `/health` cron ping if you
want to keep it warm.
