import { useState } from 'react'
import { useGameStore } from '../../store/gameStore.js'
import { formatNumber } from '../../utils/formatNumber.js'
import BottomNav from '../../components/BottomNav/BottomNav.jsx'
import UpgradeCard from '../../components/UpgradeCard/UpgradeCard.jsx'

const coreUpgrades = {
  tap: { title: 'За клик', icon: '👆', description: 'Earn per tap', color: 'text-amber-200' },
  auto: { title: 'Авто в сек', icon: '🤖', description: 'Profit per hour', color: 'text-emerald-200' },
  energy: { title: 'Лимит энергии', icon: '⚡', description: 'Energy Limit', color: 'text-yellow-200' },
}

export default function UpgradesPage() {
  const coins = useGameStore((state) => state.coins)
  const incomePerHour = useGameStore((state) => state.incomePerHour)
  const upgrades = useGameStore((state) => state.upgrades)
  const [selected, setSelected] = useState('')

  return (
    <section className="screen">
      <div className="screen-content">
        <p className="muted text-sm">РАЗВИТИЕ</p>
        <h1 className="mt-2 text-3xl font-bold">Прокачка</h1>
        <div className="panel mt-5 flex items-center justify-between px-4 py-3">
          <div><p className="muted text-xs">Баланс</p><p className="mt-1 font-bold">🪙 {formatNumber(coins)}</p></div>
          <div className="text-right"><p className="muted text-xs">Доход в час</p><p className="mt-1 font-bold">+{formatNumber(incomePerHour)}</p></div>
        </div>
        <h2 className="section-heading">Основные улучшения</h2>
        <div className="mt-3 space-y-3">
          {Object.entries(coreUpgrades).map(([type, definition]) => (
            <CoreUpgradeCard
              key={type}
              type={type}
              definition={definition}
              onDetails={() => setSelected(type)}
            />
          ))}
        </div>
        <h2 className="section-heading">Пассивный доход</h2>
        <div className="mt-3 space-y-3 pb-3">
          {upgrades.map((upgrade) => <UpgradeCard key={upgrade.id} upgrade={upgrade} />)}
        </div>
      </div>
      <BottomNav />
      {selected && <UpgradeLevelsModal type={selected} onClose={() => setSelected('')} />}
    </section>
  )
}

function CoreUpgradeCard({ type, definition, onDetails }) {
  const coins = useGameStore((state) => state.coins)
  const earnPerTap = useGameStore((state) => state.earnPerTap)
  const tapUpgradeLevel = useGameStore((state) => state.tapUpgradeLevel)
  const autoPerSec = useGameStore((state) => state.autoPerSec)
  const autoUpgradeLevel = useGameStore((state) => state.autoUpgradeLevel)
  const maxEnergy = useGameStore((state) => state.maxEnergy)
  const energyLimitUpgradeLevel = useGameStore((state) => state.energyLimitUpgradeLevel)
  const rebirthMultiplier = useGameStore((state) => state.rebirthMultiplier)
  const buyTapUpgrade = useGameStore((state) => state.buyTapUpgrade)
  const buyAutoUpgrade = useGameStore((state) => state.buyAutoUpgrade)
  const buyEnergyUpgrade = useGameStore((state) => state.buyEnergyUpgrade)
  const level = type === 'tap'
    ? tapUpgradeLevel
    : type === 'auto' ? autoUpgradeLevel : energyLimitUpgradeLevel
  const value = type === 'tap'
    ? earnPerTap * rebirthMultiplier
    : type === 'auto' ? autoPerSec * rebirthMultiplier : maxEnergy
  const cost = type === 'tap'
    ? Math.floor(100 * Math.pow(1.7, level))
    : type === 'auto'
      ? level === 0 ? 100 : Math.floor(250 * Math.pow(1.65, level - 1))
      : Math.floor(100 * Math.pow(1.7, level))
  const canBuy = coins >= cost

  function purchase() {
    if (type === 'tap') buyTapUpgrade()
    else if (type === 'auto') buyAutoUpgrade()
    else buyEnergyUpgrade()
  }

  return (
    <article data-sound-click className="upgrade-tile">
      <button type="button" className="upgrade-info" onClick={onDetails} aria-label={`Подробнее: ${definition.title}`}>
        <span className="upgrade-icon">{definition.icon}</span>
        <span className="min-w-0 flex-1 text-left">
          <span className="flex items-center justify-between gap-2">
            <strong>{definition.title}</strong><span className="muted text-xs">Lv. {level}</span>
          </span>
          <span className={`mt-1 block text-xs ${definition.color}`}>
            {definition.description} · {type === 'energy' ? `${value} ⚡ · +50 за уровень` : `+${value.toFixed(2)}${type === 'auto' ? ' / сек' : ''}`}
          </span>
          <span className="mt-2 block text-xs font-semibold text-amber-100">🪙 {formatNumber(cost)}</span>
          {!canBuy && <span className="muted mt-1 block text-[10px]">Не хватает {formatNumber(cost - coins)} 🪙</span>}
        </span>
      </button>
      <button type="button" className="buy-button" disabled={!canBuy} onClick={purchase}>Купить</button>
    </article>
  )
}

function UpgradeLevelsModal({ type, onClose }) {
  const selected = coreUpgrades[type]
  const level = useGameStore((state) => (
    type === 'tap' ? state.tapUpgradeLevel : type === 'auto' ? state.autoUpgradeLevel : state.energyLimitUpgradeLevel
  ))
  const value = useGameStore((state) => (
    type === 'tap' ? state.earnPerTap : type === 'auto' ? state.autoPerSec : state.maxEnergy
  ))
  const rebirthMultiplier = useGameStore((state) => state.rebirthMultiplier)
  const coins = useGameStore((state) => state.coins)
  const buyTapUpgrade = useGameStore((state) => state.buyTapUpgrade)
  const buyAutoUpgrade = useGameStore((state) => state.buyAutoUpgrade)
  const buyEnergyUpgrade = useGameStore((state) => state.buyEnergyUpgrade)

  function getPrice(targetLevel) {
    if (type !== 'auto') return Math.floor(100 * Math.pow(1.7, targetLevel - 1))
    return targetLevel === 1 ? 100 : Math.floor(250 * Math.pow(1.65, targetLevel - 2))
  }

  return (
    <div data-sound-click className="modal-backdrop" onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section data-sound-click className="levels-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Закрыть">×</button>
        <h2 id="modal-title">{selected.title}</h2>
        <p className="muted mt-1 text-sm">
          {type === 'energy' ? `Лимит сейчас: ${value} энергии` : `Сейчас: +${(value * rebirthMultiplier).toFixed(2)}${type === 'auto' ? ' монет/сек' : ' за клик'}`}
        </p>
        <div className="mt-4 space-y-2">
          {Array.from({ length: 5 }, (_, index) => {
            const targetLevel = index + 1
            const price = getPrice(targetLevel)
            const current = targetLevel === level + 1
            const amount = type === 'tap'
              ? targetLevel === 1 ? 1.25 : targetLevel <= 3 ? 1.25 + (targetLevel - 1) * 0.25 : 1.5 + (targetLevel - 3) * 0.5
              : type === 'auto'
                ? targetLevel === 1 ? 1 : targetLevel <= 3 ? 1 + (targetLevel - 1) * 0.25 : 1.5 + (targetLevel - 3) * 0.5
                : 100 + targetLevel * 50
            return (
              <div key={targetLevel} className={`level-row ${current ? 'level-row-current' : ''}`}>
                <span>lvl {targetLevel} <b>{type === 'energy' ? `${amount} ⚡` : `+${(amount * rebirthMultiplier).toFixed(2)}`}</b></span>
                <span className="level-price">🪙 {formatNumber(price)}</span>
                <button
                  type="button"
                  disabled={!current || coins < price}
                  onClick={() => {
                    if (type === 'tap') buyTapUpgrade()
                    else if (type === 'auto') buyAutoUpgrade()
                    else buyEnergyUpgrade()
                  }}
                  className="level-buy"
                >
                  {targetLevel <= level ? '✓' : 'Купить'}
                </button>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
