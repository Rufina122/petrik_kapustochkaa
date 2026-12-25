import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useGameStore } from '../../store/gameStore.js'

export default function GlobalToast() {
  const toast = useGameStore((state) => state.toast)
  const toastId = useGameStore((state) => state.toastId)
  const clearToast = useGameStore((state) => state.clearToast)

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => clearToast(toastId), 2200)
    return () => window.clearTimeout(timer)
  }, [clearToast, toast, toastId])

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toastId}
          className="global-toast"
          role="status"
          initial={{ opacity: 0, y: -16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10 }}
        >
          {toast}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
