import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    apply: 'serve',
  },
  // tailwindcss() lê as classes que você usa nos .tsx e gera só o CSS necessário
  plugins: [react(), tailwindcss()],
  resolve: {
    // "@/components/Logo" em vez de "../../components/Logo"
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    // Dev only: requests to /api/* go to Rails on :3000 (ADR 0017).
    // To the browser it's one origin (localhost:5173), so no CORS setup is needed.
    proxy: {
      '/api': 'http://localhost:3000',
      // Live chat (ADR 0024): the WebSocket goes to Rails' Action Cable too
      '/cable': { target: 'ws://localhost:3000', ws: true },
    },
  },
})
