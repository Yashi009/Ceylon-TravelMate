import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  server: {
    port: 5174,
    proxy: {
      '/api': {
        target: 'http://localhost:5007',
        changeOrigin: true,
      }
    }
  },
  plugins: [
    tailwindcss(),
    react()
  ],
})
