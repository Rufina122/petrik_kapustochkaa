export function formatNumber(value) {
  const number = Number(value) || 0
  const absolute = Math.abs(number)

  if (absolute >= 1_000_000) {
    return `${trimDecimal(number / 1_000_000)}M`
  }
  if (absolute >= 1_000) {
    return `${trimDecimal(number / 1_000)}K`
  }
  return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(number)
}

function trimDecimal(value) {
  return value.toFixed(1).replace(/\.0$/, '')
}
