import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Ruta del repo en GitHub Pages: https://<usuario>.github.io/Pomodoro/
  base: '/Pomodoro/',
  plugins: [react()],
})
