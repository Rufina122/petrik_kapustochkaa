export function getPetrikImage(level) {
  const safeLevel = Number(level)
  if (!Number.isFinite(safeLevel) || safeLevel < 25) return '/Images/0_lvl_petrik.png'
  if (safeLevel >= 100) return '/Images/100_lvl_petrik.png'
  if (safeLevel >= 50) return '/Images/50_lvl_petrik.png'
  return '/Images/25_lvl_petrik.png'
}
