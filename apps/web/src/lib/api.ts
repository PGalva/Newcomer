/*
 * The one place the React app talks to the Rails API (apps/api).
 *
 * Paths are relative ("/api/v1/..."): in development Vite's proxy forwards
 * them to Rails on :3000; in production the API sits behind the same domain.
 * Same origin means the browser sends the session cookie by itself
 * (ADR 0019): no token handling anywhere in the app.
 */
export class ApiError extends Error {
  // Written out (not `constructor(public status…)`): the project's TS config
  // only allows syntax that can be erased to plain JavaScript.
  status: number
  /** Per-field validation errors from a 422, e.g. { password: ["is too short…"] } */
  details: Record<string, string[]>

  constructor(status: number, message: string, details: Record<string, string[]> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE'

async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`/api/v1${path}`, {
    method,
    headers: {
      Accept: 'application/json',
      // Writes must be JSON: the API refuses anything else with 415 (CSRF, ADR 0019)
      ...(method === 'GET' ? {} : { 'Content-Type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (res.status === 204) return undefined as T
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(res.status, data.error ?? `${method} ${path} failed with ${res.status}`, data.details)
  return data as T
}

export const apiGet = <T>(path: string) => request<T>('GET', path)
export const apiPost = <T>(path: string, body?: unknown) => request<T>('POST', path, body ?? {})
export const apiPatch = <T>(path: string, body?: unknown) => request<T>('PATCH', path, body ?? {})
export const apiDelete = <T>(path: string) => request<T>('DELETE', path)

export type Health = { status: 'ok' | 'degraded'; database: 'ok' | 'unreachable'; rails: string }

export const getHealth = () => apiGet<Health>('/health')
