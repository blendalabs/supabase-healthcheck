# AGENTS.md

## Project
- Vercel serverless function that health-checks Supabase availability for UpDown.io monitoring.
- Single endpoint: `GET /api/health` — returns JSON, HTTP 200 (healthy) or 503 (unhealthy).
- Repo: https://github.com/blendalabs/supabase-healthcheck

## Key files
- `api/health.ts` — the only source file; all check logic lives here.
- `.env.example` — template for required secrets (never commit `.env`).

## Commands
| Task       | Command               |
|------------|-----------------------|
| Install    | `npm install`         |
| Dev server | `npm run dev`         |
| Typecheck  | `npm run typecheck`   |
| Deploy     | `npm run deploy`      |

## Rules
- Do not add frameworks, routers, or extra dependencies.
- Keep `api/health.ts` under 80 lines.
- Use native `fetch` only — do not import `@supabase/supabase-js`.
- Secrets live in Vercel environment variables, never in committed files.
- HTTP 200 = healthy, HTTP 503 = unhealthy. Never return 200 with `status: "error"`.
- Do not use `SERVICE_ROLE_KEY` — the anon key in the `apikey` header is sufficient for `/auth/v1/health` (the `/rest/v1/` root requires service_role).
