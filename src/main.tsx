import '@fontsource-variable/public-sans/index.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-600.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { startReveals } from './lib/reveal'

startReveals()

// A tab left open across an update asks for files that have been replaced. Load the new version, once.
window.addEventListener('vite:preloadError', (e) => {
  try {
    if (sessionStorage.getItem('reloaded')) return
    sessionStorage.setItem('reloaded', '1')
  } catch {
    return
  }
  e.preventDefault()
  window.location.reload()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
