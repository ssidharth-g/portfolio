import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base keeps the built site portable: it works at a domain root
// and in a subfolder (for example a GitHub Pages project site).
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { host: '0.0.0.0', port: 3000 },
  preview: { host: '0.0.0.0', port: 4173 },
})
