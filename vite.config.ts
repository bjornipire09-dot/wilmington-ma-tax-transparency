import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The public address, needed only by link previews. The deploy workflow sets it.
const siteUrl = (process.env.SITE_URL ?? 'http://localhost:4173').replace(/\/*$/, '/')

export default defineConfig({
  // Relative paths let the built site run from any folder on any static host.
  base: './',
  plugins: [react(), tailwindcss(), { name: 'site-url', transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', siteUrl) }],
})
