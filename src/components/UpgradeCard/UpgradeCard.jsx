import { useGameStore } from '../../store/gameStore.js'
import { formatNumber } from '../../utils/formatNumber.js'

export default function UpgradeCard({ upgrade }) {
  const coins = useGameStore((state) => state.coins)
  const buyUpgrade = useGameStore((state) => state.buyUpgrade)
  const rebirthMultiplier = useGameStore((state) => state.rebirthMultiplier)
  const cost = Math.floor(upgrade.baseCost * Math.pow(1.5, upgrade.level))
  const maxed = upgrade.level >= upgrade.maxLevel
  const shortfall = Math.max(0, cost - coins)

  return (
    <article data-sound-click className="panel flex items-center gap-3 p-4">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-400/10 text-2xl">
        {upgrade.icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <h2 className="truncate font-semibold">{upgrade.name}</h2>
          <span className="muted shrink-0 text-xs">Lv. {upgrade.level} / {upgrade.maxLevel}</span>
        </div>
        <p className="muted mt-1 text-xs">Доход +{formatNumber(upgrade.baseIncome * upgrade.level * rebirthMultiplier)} / ч</p>
        <p className="mt-2 text-xs font-semibold text-amber-200">
          {maxed ? 'Максимальный уровень' : `🪙 ${formatNumber(cost)}`}
        </p>
        {!maxed && shortfall > 0 && (
          <p className="muted mt-1 text-xs">Не хватает {formatNumber(shortfall)}</p>
        )}
      </div>
      <button
        type="button"
        onClick={() => buyUpgrade(upgrade.id)}
        disabled={maxed || shortfall > 0}
        className="primary-button shrink-0 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
      >
        {maxed ? 'MAX' : 'Купить'}
      </button>
    </article>
  )
}
