/*
 * The one place the React app talks to the Rails API (apps/api).
 *
 * Paths are relative ("/api/v1/..."): in development Vite's proxy forwards
 * them to Rails on :3000; in production the API will sit behind the same
 * domain. Contexts will call these functions in Phase 4d instead of
 * reading localStorage.
 */
export class ApiError extends Error {
  // Written out (not `constructor(public status…)`): the project's TS config
  // only allows syntax that can be erased to plain JavaScript.
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiGet<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api/v1${path}`, { ...init, headers: { Accept: 'application/json', ...init?.headers } })
  if (!res.ok) throw new ApiError(res.status, `GET ${path} failed with ${res.status}`)
  return res.json() as Promise<T>
}

export type Health = { status: 'ok' | 'degraded'; database: 'ok' | 'unreachable'; rails: string }

export const getHealth = () => apiGet<Health>('/health')
