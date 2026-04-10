import type { VercelRequest, VercelResponse } from '@vercel/node'

interface HealthResponse {
  status: 'ok' | 'error'
  latency_ms: number
  timestamp: string
  message?: string
}

function chain(e: unknown): string {
  if (!(e instanceof Error)) return String(e)
  const p = [e.message]
  for (let c: unknown = e.cause; c instanceof Error; c = c.cause) p.push(c.message)
  return p.join(' → ')
}

export default async function handler(
  _req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  const supabaseUrl = process.env.SUPABASE_URL
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY
  const timeoutMs = parseInt(process.env.HEALTH_CHECK_TIMEOUT_MS ?? '5000', 10)
  if (!supabaseUrl || !supabaseAnonKey) {
    const body: HealthResponse = {
      status: 'error',
      latency_ms: 0,
      timestamp: new Date().toISOString(),
      message: 'Missing SUPABASE_URL or SUPABASE_ANON_KEY environment variables',
    }
    res.status(503).json(body)
    return
  }
  // /rest/v1/ root requires service_role; anon works for GoTrue health (still proves project API is up).
  const target = `${new URL(supabaseUrl).origin}/auth/v1/health`
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  const startTime = Date.now()
  try {
    const response = await fetch(target, {
      method: 'GET',
      headers: { apikey: supabaseAnonKey },
      signal: controller.signal,
    })
    const latency_ms = Date.now() - startTime
    if (response.ok) {
      res.status(200).json({ status: 'ok', latency_ms, timestamp: new Date().toISOString() })
    } else {
      console.error('[health] bad status', { target, status: response.status })
      res.status(503).json({
        status: 'error',
        latency_ms,
        timestamp: new Date().toISOString(),
        message: `Supabase returned HTTP ${response.status}`,
      })
    }
  } catch (err) {
    const latency_ms = Date.now() - startTime
    const message = controller.signal.aborted ? `Timed out after ${timeoutMs}ms` : chain(err)
    console.error('[health] fetch failed', { target, aborted: controller.signal.aborted, err })
    res.status(503).json({ status: 'error', latency_ms, timestamp: new Date().toISOString(), message })
  } finally {
    clearTimeout(timer)
  }
}
