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
})
