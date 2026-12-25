import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { useGameStore } from './store/gameStore.js'

const redirectPath = new URLSearchParams(window.location.search).get('p')
if (redirectPath) {
  window.history.replaceState(null, '', `${import.meta.env.BASE_URL}${redirectPath}`)
}

const catchUpOnVisibilityChange = () => {
  useGameStore.getState().catchUpOffline()
}

document.addEventListener('visibilitychange', catchUpOnVisibilityChange)
window.addEventListener('beforeunload', catchUpOnVisibilityChange)

window.setInterval(() => {
  useGameStore.getState().tick()
}, 1000)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
