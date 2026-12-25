import { useState } from 'react'
import { useGameStore } from '../../store/gameStore.js'
import { useSound } from '../../hooks/useSound.js'
import BottomNav from '../../components/BottomNav/BottomNav.jsx'
import CelebrationBurst from '../../components/CelebrationBurst/CelebrationBurst.jsx'

const REBIRTH_LEVEL = 10

export default function RebirthPage() {
  const level = useGameStore((state) => state.level)
  const rebirthCount = useGameStore((state) => state.rebirthCount)
  const rebirthMultiplier = useGameStore((state) => state.rebirthMultiplier)
  const doRebirth = useGameStore((state) => state.rebirth)
  const { playRebirth } = useSound()
  const [confirming, setConfirming] = useState(false)
  const [celebration, setCelebration] = useState(0)
  const available = level >= REBIRTH_LEVEL

  function confirmRebirth() {
    if (!doRebirth()) return
    playRebirth()
    setCelebration((current) => current + 1)
    setConfirming(false)
  }

  return (
    <section className="screen">
      <div className="screen-content">
        <p className="muted text-sm">НОВЫЙ СТАРТ</p>
        <h1 className="mt-2 text-3xl font-bold">Перерождение</h1>
        <div className="rebirth-hero panel mt-6">
          <div className="rebirth-gem">💎</div>
          <p className="muted text-sm">Постоянный множитель дохода</p>
          <p className="mt-1 text-4xl font-black">x{rebirthMultiplier.toFixed(2).replace(/\.00$/, '')}</p>
          <p className="muted mt-2 text-sm">Перерождений: {rebirthCount}</p>
        </div>
        <div className="panel mt-4 space-y-3 p-4 text-sm">
          <p>Доступно с <strong>10 уровня</strong>.</p>
          <p className="muted">При перерождении монеты, уровень, энергия и прокачка сбросятся. Каждый раз постоянный множитель вырастет на +0.5x.</p>
          <p className="muted">Задания и настройки звука сохраняются.</p>
        </div>
        <button
          type="button"
          disabled={!available}
          onClick={() => setConfirming(true)}
          className="primary-button mt-5 w-full px-4 py-4 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {available ? 'Переродиться' : `Нужно ещё ${Math.max(0, REBIRTH_LEVEL - level)} уровней`}
        </button>
      </div>
      <BottomNav />
      <CelebrationBurst trigger={celebration} />
      {confirming && (
        <div data-sound-click className="modal-backdrop">
          <section data-sound-click className="levels-modal" role="dialog" aria-modal="true" aria-labelledby="rebirth-confirm-title">
            <button type="button" className="modal-close" onClick={() => setConfirming(false)} aria-label="Закрыть">×</button>
            <h2 id="rebirth-confirm-title">Точно переродиться?</h2>
            <p className="muted mt-3 text-sm">Весь обычный прогресс сбросится, но множитель дохода станет x{(rebirthMultiplier + 0.5).toFixed(2).replace(/\.00$/, '')} навсегда.</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button type="button" className="secondary-button" onClick={() => setConfirming(false)}>Отмена</button>
              <button type="button" className="primary-button px-3 py-3" onClick={confirmRebirth}>Подтвердить</button>
            </div>
          </section>
        </div>
      )}
    </section>
  )
}
