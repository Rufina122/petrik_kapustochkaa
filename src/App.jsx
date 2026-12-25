import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import HomePage from './pages/HomePage/HomePage.jsx'
import UpgradesPage from './pages/UpgradesPage/UpgradesPage.jsx'
import ProfilePage from './pages/ProfilePage/ProfilePage.jsx'
import TasksPage from './pages/TasksPage/TasksPage.jsx'
import RebirthPage from './pages/RebirthPage/RebirthPage.jsx'
import GlobalToast from './components/GlobalToast/GlobalToast.jsx'
import { usePWAInstall } from './hooks/usePWAInstall.js'
import { useGameStore } from './store/gameStore.js'
import { playClick } from './utils/sound.js'

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}

function AppShell() {
  const location = useLocation()
  const totalClicks = useGameStore((state) => state.totalClicks)
  const { canInstall, installed, install } = usePWAInstall()
  const [installDialogOpen, setInstallDialogOpen] = useState(false)
  const [showSplash, setShowSplash] = useState(true)
  const autoPrompted = useRef(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 700)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    const dismissed = window.localStorage.getItem('petrik-install-dismissed') === 'true'
    if (totalClicks >= 5 && canInstall && !installed && !dismissed && !autoPrompted.current) {
      autoPrompted.current = true
      setInstallDialogOpen(true)
    }
  }, [canInstall, installed, totalClicks])

  function openInstallDialog() {
    autoPrompted.current = true
    setInstallDialogOpen(true)
  }

  async function handleInstall() {
    const accepted = await install()
    if (!accepted) window.localStorage.setItem('petrik-install-dismissed', 'true')
    setInstallDialogOpen(false)
  }

  function closeInstallDialog() {
    autoPrompted.current = true
    window.localStorage.setItem('petrik-install-dismissed', 'true')
    setInstallDialogOpen(false)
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
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            className="route-frame"
            initial={{ opacity: 0, y: 7 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.18 }}
          >
            <Routes location={location}>
              <Route
                path="/"
                element={<HomePage installed={installed} canInstall={canInstall} onInstallClick={openInstallDialog} />}
              />
              <Route path="/upgrades" element={<UpgradesPage />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/rebirth" element={<RebirthPage />} />
              <Route
                path="/profile"
                element={<ProfilePage installed={installed} canInstall={canInstall} onInstallClick={openInstallDialog} />}
              />
              <Route path="*" element={<HomePage installed={installed} canInstall={canInstall} onInstallClick={openInstallDialog} />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      )}
      <GlobalToast />
      {installDialogOpen && (
        <InstallDialog
          canInstall={canInstall}
          onInstall={handleInstall}
          onClose={closeInstallDialog}
        />
      )}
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
      <img src="/Images/icon_app.png" alt="" />
      <h1>Петрик Капусточка</h1>
      <p>Тапай · прокачивай · эволюционируй</p>
    </motion.div>
  )
}

function InstallDialog({ canInstall, onInstall, onClose }) {
  return (
    <div data-sound-click className="modal-backdrop install-backdrop" onClick={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section data-sound-click className="install-dialog" role="dialog" aria-modal="true" aria-labelledby="install-title">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Закрыть">×</button>
        <img src="/Images/icon_app.png" alt="" />
        <h2 id="install-title">{canInstall ? 'Установить «Петрик Капусточка»?' : 'Как установить?'}</h2>
        {canInstall ? (
          <>
            <p>Хотите скачать приложение на телефон? Игра будет работать офлайн как обычное приложение.</p>
            <button type="button" className="primary-button install-primary" onClick={onInstall}>
              📲 Скачать приложение
            </button>
          </>
        ) : (
          <div className="install-instructions">
            <p><strong>iPhone / iPad:</strong> нажмите «Поделиться», затем «На экран „Домой“».</p>
            <p><strong>Android / Chrome:</strong> откройте меню браузера и выберите «Установить приложение».</p>
            <p className="muted">Если приложение уже установлено, откройте его с домашнего экрана.</p>
          </div>
        )}
        <button type="button" className="secondary-button install-later" onClick={onClose}>
          {canInstall ? 'Позже' : 'Понятно'}
        </button>
      </section>
    </div>
  )
}
