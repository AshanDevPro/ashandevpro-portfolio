import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { loadContent } from './content/load'

const content = await loadContent()
const root = document.getElementById('root')!

createRoot(root).render(
  <StrictMode>
    <App content={content} />
  </StrictMode>,
)

// The page appears after the browser has looked for the #section in the address, so go there now.
if (window.location.hash) {
  requestAnimationFrame(() => document.getElementById(window.location.hash.slice(1))?.scrollIntoView())
}
