import { formatNumber } from '../../utils/formatNumber.js'
import { useGameStore } from '../../store/gameStore.js'
import { useSound } from '../../hooks/useSound.js'
import BottomNav from '../../components/BottomNav/BottomNav.jsx'
import SoundToggle from '../../components/SoundToggle/SoundToggle.jsx'
import { publicAsset } from '../../utils/publicAsset.js'

const evolutions = [
  { level: 0, image: publicAsset('Images/0_lvl_petrik.png'), name: 'Росток' },
  { level: 25, image: publicAsset('Images/25_lvl_petrik.png'), name: 'Капустный герой' },
  { level: 50, image: publicAsset('Images/50_lvl_petrik.png'), name: 'Супер-Петрик' },
  { level: 100, image: publicAsset('Images/100_lvl_petrik.png'), name: 'Легенда' },
]

export default function ProfilePage({ installed, onInstallClick }) {
  const level = useGameStore((state) => state.level)
  const totalClicks = useGameStore((state) => state.totalClicks)
  const totalCoinsEarned = useGameStore((state) => state.totalCoinsEarned)
  const bestCoins = useGameStore((state) => state.bestCoins)
  const bestLevel = useGameStore((state) => state.bestLevel)
  const rebirthCount = useGameStore((state) => state.rebirthCount)
  const rebirthMultiplier = useGameStore((state) => state.rebirthMultiplier)
  const coins = useGameStore((state) => state.coins)
  const incomePerHour = useGameStore((state) => state.incomePerHour)
  const resetProgress = useGameStore((state) => state.resetProgress)
  const { volume, setVolume } = useSound()

  const achievements = [
    { icon: '👆', label: 'Первый клик', unlocked: totalClicks >= 1 },
    { icon: '🐰', label: '100 кликов', unlocked: totalClicks >= 100 },
    { icon: '💎', label: 'Первое перерождение', unlocked: rebirthCount >= 1 },
    { icon: '✨', label: 'Эволюция 25', unlocked: bestLevel >= 25 },
    { icon: '🔥', label: 'Эволюция 50', unlocked: bestLevel >= 50 },
    { icon: '🌈', label: 'Эволюция 100', unlocked: bestLevel >= 100 },
    { icon: '👑', label: 'Миллионер', unlocked: bestCoins >= 1_000_000 },
  ]
  let currentEvolutionLevel = 0
  for (const evolution of evolutions) {
    if (level >= evolution.level) currentEvolutionLevel = evolution.level
  }

  function handleReset() {
    if (window.confirm('Сбросить весь прогресс? Это действие нельзя отменить.')) {
      resetProgress()
    }
  }

  return (
    <section className="screen">
      <div className="screen-content">
        <p className="muted text-sm">ВАШ АККАУНТ</p>
        <h1 className="mt-2 text-3xl font-bold">Профиль</h1>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <StatCard label="Текущий уровень" value={formatNumber(level)} />
          <StatCard label="Всего кликов" value={formatNumber(totalClicks)} />
          <StatCard label="Монет заработано" value={formatNumber(totalCoinsEarned)} />
          <StatCard label="Доход в час" value={`+${formatNumber(incomePerHour)}`} />
          <StatCard label="Перерождения" value={formatNumber(rebirthCount)} />
          <StatCard label="Множитель" value={`x${rebirthMultiplier.toFixed(2).replace(/\.00$/, '')}`} />
        </div>

        <section className="panel mt-4 p-4">
          <h2 className="font-bold">Эволюции Петрика</h2>
          <div className="evolution-gallery mt-3">
            {evolutions.map((evolution) => {
              const unlocked = bestLevel >= evolution.level
              const current = currentEvolutionLevel === evolution.level
              return (
                <article
                  key={evolution.level}
                  className={`evolution-card ${unlocked ? 'evolution-unlocked' : 'evolution-locked'} ${current ? 'evolution-current' : ''}`}
                >
                  <img src={evolution.image} alt={evolution.name} />
                  {!unlocked && <span className="evolution-lock">🔒</span>}
                  <strong>{evolution.level === 0 ? 'Ур. 0+' : `Ур. ${evolution.level}+`}</strong>
                  <span>{evolution.name}</span>
                </article>
              )
            })}
          </div>
          <p className="muted mt-2 text-xs">Лучший уровень: {formatNumber(bestLevel)}</p>
        </section>

        <section className="achievement-panel panel mt-4 p-4">
          <h2 className="font-bold">Достижения</h2>
          <div className="achievement-grid mt-3">
            {achievements.map((achievement) => (
              <div key={achievement.label} className={`achievement ${achievement.unlocked ? 'achievement-unlocked' : ''}`}>
                <span>{achievement.unlocked ? achievement.icon : '🔒'}</span>
                <span>{achievement.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="record-card panel mt-4 p-4">
          <span className="record-medal">🏆</span>
          <div>
            <p className="font-bold">Личный рекорд Петрика</p>
            <p className="muted mt-1 text-sm">Баланс {formatNumber(coins)} · максимум {formatNumber(bestCoins)} монет · уровень {formatNumber(bestLevel)}</p>
          </div>
        </section>

        <div className="panel mt-4 space-y-5 p-4">
          <h2 className="font-bold">Настройки</h2>
          {!installed && (
            <div className="space-y-2">
              <p className="font-semibold">Установка PWA</p>
              <p className="muted text-sm">Нажми, чтобы открыть системное окно установки.</p>
              <button type="button" className="install-profile-button w-full" onClick={onInstallClick}>
                📲 Скачать приложение
              </button>
            </div>
          )}
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold">Звуковые эффекты</p>
              <p className="muted mt-1 text-sm">Настройки звука</p>
            </div>
            <SoundToggle />
          </div>
          <label className="block">
            <span className="flex justify-between text-sm">
              <span>Громкость</span>
              <span className="muted">{Math.round(volume * 100)}%</span>
            </span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(event) => setVolume(event.target.value)}
              className="mt-3 w-full accent-violet-400"
              aria-label="Громкость звука"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="mt-6 w-full rounded-2xl border border-red-400/20 bg-red-400/5 px-4 py-4 font-semibold text-red-200 transition hover:bg-red-400/10"
        >
          Сбросить прогресс
        </button>
      </div>
      <BottomNav />
    </section>
  )
}

function StatCard({ label, value }) {
  return (
    <div className="profile-stat">
      <p className="muted text-xs">{label}</p>
      <p className="mt-2 text-xl font-bold tabular-nums">{value}</p>
    </div>
  )
}
