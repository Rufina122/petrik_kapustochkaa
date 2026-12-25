import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useGameStore } from '../../store/gameStore.js'
import { useSound } from '../../hooks/useSound.js'
import { getPetrikImage } from '../../utils/getPetrikImage.js'
import { publicAsset } from '../../utils/publicAsset.js'
import CelebrationBurst from '../CelebrationBurst/CelebrationBurst.jsx'

export default function ClickerArea() {
  const level = useGameStore((state) => state.level)
  const addClick = useGameStore((state) => state.addClick)
  const { playLevelUp, playRebirth } = useSound()
  const [failedSprites, setFailedSprites] = useState({})
  const [floats, setFloats] = useState([])
  const [particles, setParticles] = useState([])
  const [notice, setNotice] = useState('')
  const [combo, setCombo] = useState(0)
  const [flash, setFlash] = useState(0)
  const [celebration, setCelebration] = useState(0)
  const clickTimes = useRef([])
  const comboTimer = useRef(0)
  const spriteStage = level >= 100 ? '100' : level >= 50 ? '50' : level >= 25 ? '25' : '0'
  const sprite = getPetrikImage(level)
  const fallbackSprite = getPetrikImage(0)
  const displayedSprite = failedSprites[sprite] && sprite !== fallbackSprite
    ? fallbackSprite
    : sprite

  useEffect(() => () => window.clearTimeout(comboTimer.current), [])

  function handleClick(event) {
    const result = addClick()
    if (!result.accepted) {
      setNotice('Нет энергии')
      window.setTimeout(() => setNotice(''), 900)
      return
    }

    const bounds = event.currentTarget.getBoundingClientRect()
    const now = performance.now()
    const recentClicks = [...clickTimes.current.filter((timestamp) => now - timestamp < 2000), now]
    clickTimes.current = recentClicks
    const comboLevel = recentClicks.length >= 6 ? Math.min(5, Math.floor(recentClicks.length / 5) + 1) : 0
    setCombo(comboLevel)
    window.clearTimeout(comboTimer.current)
    if (comboLevel) comboTimer.current = window.setTimeout(() => setCombo(0), 900)
    if (typeof navigator !== 'undefined') navigator.vibrate?.(10)

    const reward = {
      id: `${Date.now()}-${Math.random()}`,
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
      drift: (Math.random() - 0.5) * 55,
      earned: result.earned,
    }
    setFloats((current) => [...current, reward])
    window.setTimeout(() => setFloats((current) => current.filter((item) => item.id !== reward.id)), 850)

    const newParticles = Array.from({ length: 2 + Math.floor(Math.random() * 3) }, () => ({
      id: `${Date.now()}-${Math.random()}`,
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
      drift: (Math.random() - 0.5) * 120,
      rise: 35 + Math.random() * 70,
      rotate: (Math.random() - 0.5) * 150,
    }))
    setParticles((current) => [...current, ...newParticles])
    window.setTimeout(() => {
      const particleIds = new Set(newParticles.map((particle) => particle.id))
      setParticles((current) => current.filter((particle) => !particleIds.has(particle.id)))
    }, 850)
    setFlash((current) => current + 1)

    if (result.levelUps.length) {
      playLevelUp()
      const evolved = result.levelUps.some((nextLevel) => [25, 50, 100].includes(nextLevel))
      setNotice(evolved
        ? '🔥 ЭВОЛЮЦИЯ! Петрик стал сильнее!'
        : `Уровень ${result.levelUps[result.levelUps.length - 1]}!`)
      if (evolved) {
        playRebirth()
        setCelebration((current) => current + 1)
      }
      window.setTimeout(() => setNotice(''), 1700)
    }
  }

  return (
    <div className="pet-stage">
      <CelebrationBurst trigger={celebration} />
      <motion.button
        type="button"
        aria-label="Нажми на Петрика"
        onClick={handleClick}
        whileTap={{ scale: 0.94, transition: { duration: 0.12, repeat: 0 } }}
        animate={{ scale: [1, 1.025, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        className={`pet-orbit petrik-tap aura-level-${spriteStage}`}
      >
        <motion.span
          key={flash}
          className="pet-flash"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: [0, 0.8, 0], scale: [0.5, 1.15, 1.4] }}
          transition={{ duration: 0.42 }}
        />
        <AnimatePresence mode="wait">
          {failedSprites[displayedSprite] ? (
            <motion.span
              key="fallback"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="pet-placeholder"
              role="img"
              aria-label="Петрик"
            >
              🐰
            </motion.span>
          ) : (
            <motion.img
              key={displayedSprite}
              src={displayedSprite}
              alt="Петрик Капусточка"
              initial={{ opacity: 0, scale: 0.84 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.84 }}
              transition={{ duration: 0.2 }}
              onError={() => {
                if (displayedSprite !== fallbackSprite) {
                  setFailedSprites((current) => ({ ...current, [sprite]: true }))
                } else {
                  setFailedSprites((current) => ({ ...current, [displayedSprite]: true }))
                }
              }}
              className="pet-image"
            />
          )}
        </AnimatePresence>
        <AnimatePresence>
          {particles.map((particle) => (
            <motion.img
              key={particle.id}
              src={publicAsset('Images/coin.png')}
              alt=""
              initial={{ opacity: 0, scale: 0.35, x: 0, y: 0, rotate: 0 }}
              animate={{ opacity: [0, 1, 0], scale: [0.35, 1, 0.65], x: particle.drift, y: -particle.rise, rotate: particle.rotate }}
              transition={{ duration: 0.78, ease: 'easeOut' }}
              className="coin-particle"
              style={{ left: particle.x, top: particle.y }}
            />
          ))}
        </AnimatePresence>
        <AnimatePresence>
          {floats.map((item) => (
            <motion.span
              key={item.id}
              initial={{ opacity: 0, y: 0, scale: 0.7 }}
              animate={{ opacity: 1, y: -78, x: item.drift, scale: 1.12 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.75 }}
              className="tap-reward"
              style={{ left: item.x, top: item.y }}
            >
              +{Number(item.earned).toFixed(2)} <CoinIcon />
            </motion.span>
          ))}
        </AnimatePresence>
        <AnimatePresence>
          {combo > 1 && (
            <motion.span
              className="combo-badge"
              initial={{ opacity: 0, y: 8, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6 }}
            >
              Комбо x{combo}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
      <AnimatePresence>
        {notice && (
          <motion.div
            key={notice}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="level-toast"
            role="status"
          >
            {notice}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function CoinIcon() {
  const [missing, setMissing] = useState(false)
  return missing
    ? <span aria-hidden="true">🪙</span>
    : <img src={publicAsset('Images/coin.png')} alt="" onError={() => setMissing(true)} className="h-5 w-5 object-contain" />
}
