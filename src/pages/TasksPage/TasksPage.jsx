import { useGameStore } from '../../store/gameStore.js'
import { formatNumber } from '../../utils/formatNumber.js'
import BottomNav from '../../components/BottomNav/BottomNav.jsx'

const taskDefinitions = [
  { id: 'rebirth', title: 'Сделай первое перерождение', detail: 'Переродись один раз', reward: 1000, icon: '💎' },
  { id: 'tap-upgrade', title: 'Улучши клик до 1.25', detail: 'Купи первое улучшение клика', reward: 200, icon: '👆' },
  { id: 'auto-upgrade', title: 'Купи авто в сек (1 уровень)', detail: 'Первый уровень стоит 100 монет', reward: 150, icon: '🤖' },
  { id: 'level-five', title: 'Достигни 5 уровня', detail: 'Набирай XP, нажимая на Петрика', reward: 500, icon: '⭐' },
  { id: 'hundred-clicks', title: 'Сделай 100 кликов', detail: 'Клики засчитываются при наличии энергии', reward: 100, icon: '🐰' },
]

export default function TasksPage() {
  const level = useGameStore((state) => state.level)
  const totalClicks = useGameStore((state) => state.totalClicks)
  const earnPerTap = useGameStore((state) => state.earnPerTap)
  const autoUpgradeLevel = useGameStore((state) => state.autoUpgradeLevel)
  const rebirthCount = useGameStore((state) => state.rebirthCount)
  const tasks = useGameStore((state) => state.tasks)
  const completedTasks = useGameStore((state) => state.completedTasks)
  const claimTask = useGameStore((state) => state.claimTask)

  function isComplete(id) {
    if (completedTasks[id]) return true
    if (id === 'rebirth') return rebirthCount > 0
    if (id === 'tap-upgrade') return earnPerTap >= 1.25
    if (id === 'auto-upgrade') return autoUpgradeLevel >= 1
    if (id === 'level-five') return level >= 5
    return totalClicks >= 100
  }

  function getProgress(id) {
    if (completedTasks[id]) {
      if (id === 'level-five') return '5 / 5'
      if (id === 'hundred-clicks') return '100 / 100'
      return '1 / 1'
    }
    if (id === 'rebirth') return `${Math.min(rebirthCount, 1)} / 1`
    if (id === 'tap-upgrade') return earnPerTap >= 1.25 ? '1 / 1' : '0 / 1'
    if (id === 'auto-upgrade') return `${Math.min(autoUpgradeLevel, 1)} / 1`
    if (id === 'level-five') return `${Math.min(level, 5)} / 5`
    return `${Math.min(totalClicks, 100)} / 100`
  }

  function getProgressRatio(id) {
    if (completedTasks[id]) return 1
    if (id === 'rebirth') return Math.min(1, rebirthCount)
    if (id === 'tap-upgrade') return earnPerTap >= 1.25 ? 1 : 0
    if (id === 'auto-upgrade') return Math.min(1, autoUpgradeLevel)
    if (id === 'level-five') return Math.min(1, level / 5)
    return Math.min(1, totalClicks / 100)
  }

  return (
    <section className="screen">
      <div className="screen-content">
        <p className="muted text-sm">НАГРАДЫ</p>
        <h1 className="mt-2 text-3xl font-bold">Задания</h1>
        <p className="muted mt-2 text-sm">Выполняй задания и забирай монеты.</p>
        <div className="mt-5 space-y-3 pb-3">
          {taskDefinitions.map((task) => {
            const complete = isComplete(task.id)
            const claimed = Boolean(tasks[task.id])
            return (
              <article key={task.id} data-sound-click className={`task-card ${claimed ? 'task-claimed' : complete ? 'task-ready' : ''}`}>
                <span className="task-icon">{task.icon}</span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-semibold">{task.title}</h2>
                  <p className="muted mt-1 text-xs">{task.detail}</p>
                  <div className="task-progress mt-2" role="progressbar" aria-label={`Прогресс: ${task.title}`} aria-valuenow={Math.round(getProgressRatio(task.id) * 100)} aria-valuemin={0} aria-valuemax={100}>
                    <div style={{ width: `${getProgressRatio(task.id) * 100}%` }} />
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 text-xs">
                    <span className="text-amber-100">🪙 {formatNumber(task.reward)}</span>
                    <span className="muted">{claimed ? 'Получено' : `${complete ? 'Готово' : 'Прогресс'} · ${getProgress(task.id)}`}</span>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!complete || claimed}
                  onClick={() => claimTask(task.id)}
                  className="buy-button task-claim"
                >
                  {claimed ? '✓' : 'Забрать'}
                </button>
              </article>
            )
          })}
        </div>
      </div>
      <BottomNav />
    </section>
  )
}
