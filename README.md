# supabase-healthcheck

A minimal Vercel serverless function that checks Supabase availability and returns JSON. Designed for use with [UpDown.io](https://updown.io) or any HTTP monitoring service.

## How it works

http://localhost:3000/api/health

`GET /api/health` pings Supabase Auth’s health endpoint (`/auth/v1/health` with your anon `apikey`) and returns:

- **HTTP 200** + `{ status: "ok", ... }` when Supabase is reachable
- **HTTP 503** + `{ status: "error", ... }` when it is not

## Setup

```bash
npm install
cp .env.example .env
# Fill in your values in .env
```

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `SUPABASE_URL` | Yes | Your Supabase project URL, e.g. `https://xyzxyz.supabase.co` |
| `SUPABASE_ANON_KEY` | Yes | Supabase anon/public key (JWT) |
| `HEALTH_CHECK_TIMEOUT_MS` | No | Ping timeout in ms (default: `5000`) |

Find `SUPABASE_URL` and `SUPABASE_ANON_KEY` in your Supabase dashboard under **Settings > API**.

## Local development

```bash
npm run dev
# Visit http://localhost:3000/api/health
```

## Deploy to Vercel

1. Add environment variables in the Vercel dashboard under **Settings > Environment Variables**.
2. Run:

```bash
npm run deploy
```

Or connect the GitHub repo to Vercel for automatic deployments.

## Expected responses

**Healthy:**
```json
{
  "status": "ok",
  "latency_ms": 142,
  "timestamp": "2026-04-01T12:00:00.000Z"
}
```

**Unhealthy:**
```json
{
  "status": "error",
  "latency_ms": 5001,
  "timestamp": "2026-04-01T12:00:00.000Z",
  "message": "Timed out after 5000ms"
}
```

## UpDown.io configuration

1. In UpDown.io, click **Add a check**.
2. **URL**: `https://your-project.vercel.app/api/health`
3. **Period**: 1 minute
4. **Expected HTTP status**: `200`
5. **String to check** (optional): `"ok"` — matches `"status":"ok"` in the body for a second validation layer.
6. Configure alert contacts (email, Slack, webhook) as needed.

UpDown.io will trigger an alert whenever the endpoint returns non-200 (i.e., HTTP 503 on Supabase failure).
