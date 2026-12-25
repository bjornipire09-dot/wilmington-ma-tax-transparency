import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative paths let the built site run from any folder on any static host.
  base: './',
  plugins: [react(), tailwindcss()],
})
