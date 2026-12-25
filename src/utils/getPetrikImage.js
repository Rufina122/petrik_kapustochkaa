import { publicAsset } from './publicAsset.js'

export function getPetrikImage(level) {
  const safeLevel = Number(level)
  if (!Number.isFinite(safeLevel) || safeLevel < 25) return publicAsset('Images/0_lvl_petrik.png')
  if (safeLevel >= 100) return publicAsset('Images/100_lvl_petrik.png')
  if (safeLevel >= 50) return publicAsset('Images/50_lvl_petrik.png')
  return publicAsset('Images/25_lvl_petrik.png')
}
