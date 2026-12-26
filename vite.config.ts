import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // En desarrollo el back corre aparte; el proxy evita depender de CORS.
  const backOrigin = env.VITE_BACK_PROXY_TARGET || 'http://localhost:3000'

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    server: {
      // El 5173 lo usa el front de gestión.
      port: 4200,
      strictPort: true,
      // secure: false acepta el certificado autofirmado del back de desarrollo.
      proxy: {
        '/api': { target: backOrigin, changeOrigin: true, secure: false },
        '/uploads': { target: backOrigin, changeOrigin: true, secure: false },
      },
    },
    preview: {
      port: 4200,
    },
  }
})
