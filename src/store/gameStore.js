import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const UPGRADE_DEFINITIONS = [
  { id: 'marketing', name: 'Маркетинг', icon: '📈', baseCost: 50, baseIncome: 10, maxLevel: 10 },
  { id: 'pr', name: 'PR-команда', icon: '📣', baseCost: 100, baseIncome: 25, maxLevel: 10 },
  { id: 'team', name: 'Команда', icon: '👥', baseCost: 250, baseIncome: 60, maxLevel: 10 },
  { id: 'streamers', name: 'Стримеры', icon: '🎥', baseCost: 500, baseIncome: 130, maxLevel: 10 },
  { id: 'servers', name: 'Серверы', icon: '🖥️', baseCost: 1000, baseIncome: 300, maxLevel: 10 },
]

const TASK_IDS = ['rebirth', 'tap-upgrade', 'auto-upgrade', 'level-five', 'hundred-clicks']
const finite = (value, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback

function createUpgrades(savedUpgrades = []) {
  const savedLevels = Array.isArray(savedUpgrades)
    ? Object.fromEntries(savedUpgrades.map((upgrade) => [upgrade.id, upgrade.level]))
    : savedUpgrades

  return UPGRADE_DEFINITIONS.map((upgrade) => ({
    ...upgrade,
    level: Math.min(upgrade.maxLevel, Math.max(0, finite(savedLevels?.[upgrade.id]))),
  }))
}

function getUpgradeIncome(upgrades) {
  return upgrades.reduce((income, upgrade) => income + upgrade.baseIncome * upgrade.level, 0)
}

function calculateIncomePerHour(autoPerSec, upgrades, rebirthMultiplier) {
  return (autoPerSec * 3600 + getUpgradeIncome(upgrades)) * rebirthMultiplier
}

function getCompletedTasks(state) {
  return {
    rebirth: Boolean(state.completedTasks?.rebirth || state.rebirthCount >= 1),
    'tap-upgrade': Boolean(state.completedTasks?.['tap-upgrade'] || state.earnPerTap >= 1.25),
    'auto-upgrade': Boolean(state.completedTasks?.['auto-upgrade'] || state.autoUpgradeLevel >= 1),
    'level-five': Boolean(state.completedTasks?.['level-five'] || state.level >= 5),
    'hundred-clicks': Boolean(state.completedTasks?.['hundred-clicks'] || state.totalClicks >= 100),
  }
}

function createInitialState() {
  const timestamp = Date.now()
  const upgrades = createUpgrades()

  return {
    coins: 0,
    xp: 0,
    level: 0,
    energy: 100,
    maxEnergy: 100,
    energyLimitUpgradeLevel: 0,
    totalClicks: 0,
    totalCoinsEarned: 0,
    bestCoins: 0,
    bestLevel: 0,
    earnPerTap: 1,
    tapUpgradeLevel: 0,
    autoPerSec: 0,
    autoUpgradeLevel: 0,
    upgrades,
    rebirthCount: 0,
    rebirthMultiplier: 1,
    tasks: Object.fromEntries(TASK_IDS.map((id) => [id, false])),
    completedTasks: Object.fromEntries(TASK_IDS.map((id) => [id, false])),
    incomePerHour: 0,
    toast: '',
    toastId: 0,
    soundEnabled: true,
    volume: 0.5,
    lastTick: timestamp,
    lastEnergyTick: timestamp,
  }
}

function nextXpThreshold(level) {
  return 100 + level * 50
}

export const useGameStore = create(
  persist(
    (set, get) => ({
      ...createInitialState(),
      showToast: (toast) => set((state) => ({ toast, toastId: state.toastId + 1 })),
      clearToast: (toastId) => set((state) => state.toastId === toastId ? { toast: '' } : {}),
      addClick: () => {
        const state = get()
        if (state.energy <= 0) return { accepted: false, levelUps: [], earned: 0 }

        let xp = state.xp + 1
        let level = state.level
        const levelUps = []

        while (xp >= nextXpThreshold(level)) {
          xp -= nextXpThreshold(level)
          level += 1
          levelUps.push(level)
        }

        const earned = state.earnPerTap * state.rebirthMultiplier
        const coins = state.coins + earned
        const totalClicks = state.totalClicks + 1
        const completedTasks = getCompletedTasks({ ...state, level, totalClicks })
        set({
          coins,
          xp,
          level,
          energy: Math.max(0, state.energy - 1),
          totalClicks,
          completedTasks,
          totalCoinsEarned: state.totalCoinsEarned + earned,
          bestCoins: Math.max(state.bestCoins, coins),
          bestLevel: Math.max(state.bestLevel, level),
        })

        return { accepted: true, levelUps, earned }
      },
      buyTapUpgrade: () => {
        const state = get()
        const cost = Math.floor(100 * Math.pow(1.7, state.tapUpgradeLevel))
        if (state.coins < cost) return false
        const earnPerTap = state.tapUpgradeLevel === 0
          ? 1.25
          : state.earnPerTap + (state.tapUpgradeLevel < 4 ? 0.25 : 0.5)
        set({
          coins: state.coins - cost,
          earnPerTap,
          tapUpgradeLevel: state.tapUpgradeLevel + 1,
          completedTasks: getCompletedTasks({ ...state, earnPerTap }),
        })
        get().showToast(`Доход за клик: +${(earnPerTap * state.rebirthMultiplier).toFixed(2)}`)
        return true
      },
      buyAutoUpgrade: () => {
        const state = get()
        const cost = state.autoUpgradeLevel === 0
          ? 100
          : Math.floor(250 * Math.pow(1.65, state.autoUpgradeLevel - 1))
        if (state.coins < cost) return false
        const autoPerSec = state.autoUpgradeLevel === 0
          ? 1
          : state.autoPerSec + (state.autoUpgradeLevel < 3 ? 0.25 : 0.5)
        const incomePerHour = calculateIncomePerHour(autoPerSec, state.upgrades, state.rebirthMultiplier)
        set({
          coins: state.coins - cost,
          autoPerSec,
          autoUpgradeLevel: state.autoUpgradeLevel + 1,
          incomePerHour,
          completedTasks: getCompletedTasks({ ...state, autoUpgradeLevel: state.autoUpgradeLevel + 1 }),
        })
        get().showToast(`Авто-доход: +${(autoPerSec * state.rebirthMultiplier).toFixed(2)} монеты/сек`)
        return true
      },
      buyEnergyUpgrade: () => {
        const state = get()
        const cost = Math.floor(100 * Math.pow(1.7, state.energyLimitUpgradeLevel))
        if (state.coins < cost) return false

        const maxEnergy = 100 + (state.energyLimitUpgradeLevel + 1) * 50
        set({
          coins: state.coins - cost,
          maxEnergy,
          energy: Math.min(maxEnergy, state.energy + 50),
          energyLimitUpgradeLevel: state.energyLimitUpgradeLevel + 1,
        })
        get().showToast(`Лимит энергии: ${maxEnergy}`)
        return true
      },
      buyUpgrade: (id) => {
        const state = get()
        const upgrade = state.upgrades.find((item) => item.id === id)
        if (!upgrade || upgrade.level >= upgrade.maxLevel) return false
        const cost = Math.floor(upgrade.baseCost * Math.pow(1.5, upgrade.level))
        if (state.coins < cost) return false

        const upgrades = state.upgrades.map((item) =>
          item.id === id ? { ...item, level: item.level + 1 } : item,
        )
        set({
          coins: state.coins - cost,
          upgrades,
          incomePerHour: calculateIncomePerHour(state.autoPerSec, upgrades, state.rebirthMultiplier),
        })
        get().showToast(`${upgrade.name}: уровень ${upgrade.level + 1}`)
        return true
      },
      claimTask: (id) => {
        const state = get()
        const completedTasks = getCompletedTasks(state)
        const rewards = {
          rebirth: 1000,
          'tap-upgrade': 200,
          'auto-upgrade': 150,
          'level-five': 500,
          'hundred-clicks': 100,
        }
        if (!TASK_IDS.includes(id) || state.tasks[id] || !completedTasks[id]) return false
        const coins = state.coins + rewards[id]
        set({
          coins,
          totalCoinsEarned: state.totalCoinsEarned + rewards[id],
          bestCoins: Math.max(state.bestCoins, coins),
          tasks: { ...state.tasks, [id]: true },
          completedTasks: { ...completedTasks, [id]: true },
        })
        get().showToast(`Награда получена: +${rewards[id]} монет`)
        return true
      },
      rebirth: () => {
        const state = get()
        if (state.level < 10) return false
        const rebirthCount = state.rebirthCount + 1
        const reset = createInitialState()
        const completedTasks = getCompletedTasks({ ...state, rebirthCount })
        set({
          ...reset,
          rebirthCount,
          rebirthMultiplier: 1 + rebirthCount * 0.5,
          tasks: state.tasks,
          completedTasks,
          totalClicks: state.totalClicks,
          totalCoinsEarned: state.totalCoinsEarned,
          bestCoins: state.bestCoins,
          bestLevel: state.bestLevel,
          soundEnabled: state.soundEnabled,
          volume: state.volume,
          lastTick: Date.now(),
          lastEnergyTick: Date.now(),
        })
        get().showToast(`Перерождение ${rebirthCount} · множитель x${1 + rebirthCount * 0.5}`)
        return true
      },
      toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
      setVolume: (volume) => set({ volume: Math.max(0, Math.min(1, finite(volume))) }),
      resetProgress: () => {
        localStorage.removeItem('petrik-save-v1')
        set(createInitialState())
      },
      tick: () => {
        const state = get()
        const currentTime = Date.now()
        const lastTick = finite(state.lastTick, currentTime)
        const lastEnergyTick = finite(state.lastEnergyTick, currentTime)
        const elapsedSeconds = Math.max(0, (currentTime - lastEnergyTick) / 1000)
        const elapsedHours = Math.max(0, (currentTime - lastTick) / 3_600_000)
        const energy = Math.min(state.maxEnergy, state.energy + Math.floor(elapsedSeconds))
        const incomePerHour = calculateIncomePerHour(state.autoPerSec, state.upgrades, state.rebirthMultiplier)
        const earned = incomePerHour * elapsedHours
        const coins = state.coins + earned

        set({
          coins,
          totalCoinsEarned: state.totalCoinsEarned + earned,
          bestCoins: Math.max(state.bestCoins, coins),
          incomePerHour,
          energy,
          lastTick: currentTime,
          lastEnergyTick: energy >= state.maxEnergy
            ? currentTime
            : lastEnergyTick + Math.floor(elapsedSeconds) * 1000,
        })
      },
      catchUpOffline: () => get().tick(),
    }),
    {
      name: 'petrik-save-v1',
      version: 1,
      merge: (persistedState, currentState) => {
        const saved = persistedState || {}
        const upgrades = createUpgrades(saved.upgrades)
        const rebirthCount = Math.max(0, finite(saved.rebirthCount))
        const rebirthMultiplier = Math.max(1, finite(saved.rebirthMultiplier, 1 + rebirthCount * 0.5))
        const autoPerSec = Math.max(0, finite(saved.autoPerSec))
        const level = Math.max(0, Math.floor(finite(saved.level)))
        const totalClicks = Math.max(0, Math.floor(finite(saved.totalClicks)))
        const earnPerTap = Math.max(1, finite(saved.earnPerTap, 1))
        const autoUpgradeLevel = Math.max(0, Math.floor(finite(saved.autoUpgradeLevel)))
        const energyLimitUpgradeLevel = Math.max(0, Math.floor(finite(saved.energyLimitUpgradeLevel)))
        const maxEnergy = 100 + energyLimitUpgradeLevel * 50
        const tasks = Object.fromEntries(TASK_IDS.map((id) => [id, Boolean(saved.tasks?.[id])]))
        const completedTasks = getCompletedTasks({
          ...saved,
          level,
          totalClicks,
          earnPerTap,
          autoUpgradeLevel,
          rebirthCount,
        })

        return {
          ...currentState,
          ...saved,
          coins: Math.max(0, finite(saved.coins)),
          xp: Math.max(0, finite(saved.xp)),
          level,
          energy: Math.min(maxEnergy, Math.max(0, finite(saved.energy, maxEnergy))),
          maxEnergy,
          energyLimitUpgradeLevel,
          totalClicks,
          totalCoinsEarned: Math.max(0, finite(saved.totalCoinsEarned)),
          bestCoins: Math.max(finite(saved.bestCoins), finite(saved.coins)),
          bestLevel: Math.max(finite(saved.bestLevel), finite(saved.level)),
          earnPerTap,
          tapUpgradeLevel: Math.max(0, Math.floor(finite(saved.tapUpgradeLevel))),
          autoPerSec,
          autoUpgradeLevel,
          upgrades,
          rebirthCount,
          rebirthMultiplier,
          tasks,
          completedTasks,
          incomePerHour: calculateIncomePerHour(autoPerSec, upgrades, rebirthMultiplier),
          soundEnabled: saved.soundEnabled !== false,
          volume: Math.max(0, Math.min(1, finite(saved.volume, 0.5))),
          lastTick: finite(saved.lastTick, Date.now()),
          lastEnergyTick: finite(saved.lastEnergyTick, Date.now()),
        }
      },
      onRehydrateStorage: () => (state) => {
        state?.catchUpOffline()
      },
      partialize: (state) => {
        const { toast: _toast, toastId: _toastId, ...persistedState } = state
        return persistedState
      },
    },
  ),
)

export function getXpThreshold(level) {
  return nextXpThreshold(Math.max(0, finite(level)))
}
