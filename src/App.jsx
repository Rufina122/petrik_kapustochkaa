import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import HomePage from './pages/HomePage/HomePage.jsx'
import UpgradesPage from './pages/UpgradesPage/UpgradesPage.jsx'
import ProfilePage from './pages/ProfilePage/ProfilePage.jsx'
import TasksPage from './pages/TasksPage/TasksPage.jsx'
import RebirthPage from './pages/RebirthPage/RebirthPage.jsx'
import GlobalToast from './components/GlobalToast/GlobalToast.jsx'
import { usePWAInstall } from './hooks/usePWAInstall.js'
import { useBgm } from './hooks/useBgm.js'
import { useGameStore } from './store/gameStore.js'
import { playClick } from './utils/sound.js'
import { publicAsset } from './utils/publicAsset.js'

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AppShell />
    </BrowserRouter>
  )
}

function AppShell() {
  const location = useLocation()
  const { canInstall, installed, install } = usePWAInstall()
  const showToast = useGameStore((state) => state.showToast)
  useBgm()
  const [showSplash, setShowSplash] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 700)
    return () => window.clearTimeout(timer)
  }, [])

  async function handleInstall() {
    const result = await install()
    if (result === 'unavailable') {
      showToast('Браузер пока не предоставил системную установку PWA.')
      return
    }
    if (result === 'dismissed') showToast('Установка отменена.')
  }

  function playInterfaceSound(event) {
    const target = event.target instanceof Element ? event.target : null
    if (!target || target.closest('.petrik-tap')) return
    if (target.closest('button, a, [role="button"], input[type="range"], [data-sound-click]')) {
      playClick()
    }
  }

  return (
    <main className="app-shell" onClickCapture={playInterfaceSound}>
      {showSplash ? (
        <SplashScreen />
      ) : (
        <>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              className={`route-frame ${installed ? '' : 'route-frame-with-install-banner'}`}
              initial={{ opacity: 0, y: 7 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.18 }}
            >
              <Routes location={location}>
                <Route
                  path="/"
                  element={<HomePage installed={installed} onInstallClick={handleInstall} />}
                />
                <Route path="/upgrades" element={<UpgradesPage />} />
                <Route path="/tasks" element={<TasksPage />} />
                <Route path="/rebirth" element={<RebirthPage />} />
                <Route
                  path="/profile"
                  element={<ProfilePage installed={installed} onInstallClick={handleInstall} />}
                />
                <Route path="*" element={<HomePage installed={installed} onInstallClick={handleInstall} />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
          {!installed && <InstallBanner canInstall={canInstall} onInstall={handleInstall} />}
        </>
      )}
      <GlobalToast />
    </main>
  )
}

function SplashScreen() {
  return (
    <motion.div
      className="splash-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <img src={publicAsset('Images/icon_app.png')} alt="" />
      <h1>Петрик Капусточка</h1>
      <p>Тапай · прокачивай · эволюционируй</p>
    </motion.div>
  )
}

function InstallBanner({ canInstall, onInstall }) {
  return (
    <aside className="pwa-install-banner" aria-label="Установка приложения">
      <img src={publicAsset('Images/icon_app.png')} alt="" />
      <div className="pwa-install-copy">
        <strong>Петрик Капусточка</strong>
        <span>{canInstall ? 'Установи игру и играй офлайн' : 'Установить приложение'}</span>
      </div>
      <button type="button" className="pwa-install-button" onClick={onInstall}>
        📲 Установить
      </button>
    </aside>
  )
}
