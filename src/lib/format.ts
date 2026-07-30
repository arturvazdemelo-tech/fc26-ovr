/** Escala de cor por rating, na mesma leitura visual das cartas do jogo. */
export function ratingColor(value: number): string {
  if (value >= 90) return '#4ade80'
  if (value >= 80) return '#a3e635'
  if (value >= 70) return '#facc15'
  if (value >= 60) return '#fb923c'
  if (value >= 50) return '#f87171'
  return '#94a3b8'
}

/** Fundo suave combinando com ratingColor, para chips e barras. */
export function ratingBg(value: number): string {
  return `${ratingColor(value)}1f`
}

export function clamp(value: number, min = 1, max = 99): number {
  if (Number.isNaN(value)) return min
  return Math.min(max, Math.max(min, Math.round(value)))
}
