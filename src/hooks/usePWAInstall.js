import { useCallback, useEffect, useState } from 'react'
import { useGameStore } from '../store/gameStore.js'

function isInstalled() {
  return Boolean(window.matchMedia?.('(display-mode: standalone)').matches)
    || window.navigator.standalone === true
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [installed, setInstalled] = useState(isInstalled)

  useEffect(() => {
    function handleBeforeInstallPrompt(event) {
      event.preventDefault()
      setDeferredPrompt(event)
    }

    function handleInstalled() {
      setInstalled(true)
      setDeferredPrompt(null)
      useGameStore.getState().showToast('Приложение установлено! 🎉')
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleInstalled)
    }
  }, [])

  const install = useCallback(async () => {
    if (!deferredPrompt) return 'unavailable'
    try {
      await deferredPrompt.prompt()
      const choice = await deferredPrompt.userChoice
      return choice?.outcome === 'accepted' ? 'accepted' : 'dismissed'
    } catch {
      return 'unavailable'
    } finally {
      setDeferredPrompt(null)
    }
  }, [deferredPrompt])

  return {
    canInstall: Boolean(deferredPrompt),
    installed,
    install,
  }
}
