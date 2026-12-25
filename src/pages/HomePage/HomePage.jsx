import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGameStore, getXpThreshold } from '../../store/gameStore.js'
import { formatNumber } from '../../utils/formatNumber.js'
import BottomNav from '../../components/BottomNav/BottomNav.jsx'
import ClickerArea from '../../components/ClickerArea/ClickerArea.jsx'
import SoundToggle from '../../components/SoundToggle/SoundToggle.jsx'

export default function HomePage({ installed, canInstall, onInstallClick }) {
  const navigate = useNavigate()
  const coins = useGameStore((state) => state.coins)
  const level = useGameStore((state) => state.level)
  const xp = useGameStore((state) => state.xp)
  const energy = useGameStore((state) => state.energy)
  const maxEnergy = useGameStore((state) => state.maxEnergy)
  const earnPerTap = useGameStore((state) => state.earnPerTap)
  const autoPerSec = useGameStore((state) => state.autoPerSec)
  const rebirthMultiplier = useGameStore((state) => state.rebirthMultiplier)
  const incomePerHour = useGameStore((state) => state.incomePerHour)
  const threshold = getXpThreshold(level)
  const energyRatio = maxEnergy ? energy / maxEnergy : 0

  return (
    <section className="screen home-screen">
      <header className="home-header">
        {installed ? (
          <div className="header-side-space" />
        ) : (
          <button type="button" className="install-icon-button" onClick={onInstallClick} aria-label={canInstall ? 'Скачать приложение' : 'Как установить приложение?'} title={canInstall ? 'Скачать приложение' : 'Как установить приложение?'}>
            ⬇
          </button>
        )}
        <h1>Петрик Капусточка</h1>
        <SoundToggle />
      </header>

      <div className="stat-row">
        <button type="button" className="stat-tile" onClick={() => navigate('/upgrades')}>
          <span className="stat-title tap-title">Earn per tap</span>
          <span className="stat-value"><CoinIcon /> <span className="stat-number">+{(earnPerTap * rebirthMultiplier).toFixed(2)}</span></span>
        </button>
        <button type="button" className="stat-tile" onClick={() => navigate('/upgrades')}>
          <span className="stat-title level-title">Coins to level up</span>
          <span className="stat-value">{formatNumber(Math.max(0, threshold - xp))} XP</span>
        </button>
        <button type="button" className="stat-tile" onClick={() => navigate('/upgrades')}>
          <span className="stat-title profit-title">Profit per hour</span>
          <span className="stat-value"><CoinIcon /> <span className="stat-number">+{formatNumber(incomePerHour)}</span></span>
          <span className="stat-hint">{(autoPerSec * rebirthMultiplier).toFixed(2)} / сек</span>
        </button>
      </div>

      <div className="balance-block">
        <CoinIcon large />
        <span className="balance-number">{formatNumber(coins)}</span>
      </div>
      <div className="xp-track" role="progressbar" aria-label="Опыт до следующего уровня" aria-valuenow={xp} aria-valuemin={0} aria-valuemax={threshold}>
        <div style={{ width: `${Math.min(100, (xp / threshold) * 100)}%` }} />
      </div>

      <ClickerArea />

      <div className="energy-panel">
        <div className="energy-label">
          <span>⚡ {Math.floor(energy)} / {maxEnergy}</span>
          <button type="button" className="boost-button" onClick={() => navigate('/upgrades')}>⚡ Boost</button>
        </div>
        <div className={`energy-track ${energyRatio <= 0.2 ? 'energy-low' : energyRatio <= 0.5 ? 'energy-medium' : ''}`} role="progressbar" aria-label="Энергия" aria-valuenow={Math.floor(energy)} aria-valuemin={0} aria-valuemax={maxEnergy}>
          <div style={{ width: `${Math.min(100, energyRatio * 100)}%` }} />
        </div>
      </div>
      <BottomNav />
    </section>
  )
}

function CoinIcon({ large = false }) {
  const [missing, setMissing] = useState(false)
  return missing
    ? <span aria-hidden="true">🪙</span>
    : <img
        src="/Images/coin.png"
        alt=""
        onError={() => setMissing(true)}
        className={large ? 'balance-coin' : 'stat-coin'}
      />
}
