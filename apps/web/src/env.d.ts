/// <reference types="vite/client" />

/*
 * Build-time settings (Vite replaces import.meta.env.* when it builds).
 * Only variables starting with VITE_ reach the browser, so never put a secret here.
 */
interface ImportMetaEnv {
  /**
   * Production only: where the live-chat socket goes, e.g.
   * wss://newcomer-api.onrender.com/cable (ADR 0025). Unset in development:
   * the socket uses /cable through Vite's proxy, with the session cookie.
   */
  readonly VITE_CABLE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
