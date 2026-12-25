import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const colors = ['#fbbf24', '#38bdf8', '#a78bfa', '#fb7185', '#34d399', '#fff']

export default function CelebrationBurst({ trigger }) {
  const [finishedTrigger, setFinishedTrigger] = useState(0)
  const visible = trigger > 0 && trigger !== finishedTrigger

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={trigger}
          className="celebration-layer"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.9 }}
          onAnimationComplete={() => setFinishedTrigger(trigger)}
        >
          {Array.from({ length: 32 }, (_, index) => {
            const direction = index % 2 ? 1 : -1
            const x = direction * (40 + ((index * 37) % 240))
            const y = 110 + ((index * 29) % 180)
            return (
              <motion.i
                key={`${trigger}-${index}`}
                className="confetti-piece"
                style={{
                  left: `${(index * 31) % 100}%`,
                  backgroundColor: colors[index % colors.length],
                }}
                initial={{ opacity: 0, y: -30, x: 0, rotate: 0, scale: 0.4 }}
                animate={{ opacity: [0, 1, 1, 0], y, x, rotate: direction * (180 + index * 23), scale: 1 }}
                transition={{ duration: 1.55 + (index % 4) * 0.12, ease: 'easeOut' }}
              />
            )
          })}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
