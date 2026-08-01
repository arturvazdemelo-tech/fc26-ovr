/**
 * Tiers visuais da carta. O overall define o acabamento:
 * bronze -> prata -> ouro -> icon.
 */

export const TIERS = ['bronze', 'silver', 'gold', 'icon'] as const
export type Tier = (typeof TIERS)[number]

export interface TierTheme {
  id: Tier
  label: string
  /** faixa de OVR, inclusiva */
  min: number
  max: number
  /** gradiente da moldura */
  frame: string
  /** fundo interno da carta */
  surface: string
  /** cor do numero do overall e das siglas */
  ink: string
  /** cor secundaria (nome do jogador, divisorias) */
  inkSoft: string
  /** brilho usado na animacao de evolucao */
  glow: string
  /** cor do halo/borda externa */
  edge: string
}

export const TIER_THEMES: Record<Tier, TierTheme> = {
  bronze: {
    id: 'bronze',
    label: 'Bronze',
    min: 0,
    max: 60,
    frame: 'linear-gradient(160deg, #e8ab72 0%, #c67f45 18%, #8a5227 52%, #4a2c14 100%)',
    surface: 'linear-gradient(180deg, #4a2b13 0%, #2a170a 100%)',
    ink: '#ffe0c0',
    inkSoft: '#d9a678',
    glow: '#ffb877',
    edge: '#c67f45',
  },
  silver: {
    id: 'silver',
    label: 'Prata',
    min: 61,
    max: 75,
    frame: 'linear-gradient(160deg, #f4f7fb 0%, #cfd8e3 20%, #8d9aab 55%, #5b6675 100%)',
    surface: 'linear-gradient(180deg, #6b7684 0%, #333c47 100%)',
    ink: '#ffffff',
    inkSoft: '#dbe3ec',
    glow: '#eaf1f8',
    edge: '#cfd8e3',
  },
  gold: {
    id: 'gold',
    label: 'Ouro',
    min: 76,
    max: 90,
    frame: 'linear-gradient(160deg, #fdf0b8 0%, #f0cf6a 18%, #c9992f 52%, #7d5c12 100%)',
    surface: 'linear-gradient(180deg, #8a6a1c 0%, #3c2c06 100%)',
    ink: '#fff8dd',
    inkSoft: '#e8cf92',
    glow: '#ffe89a',
    edge: '#f0cf6a',
  },
  icon: {
    id: 'icon',
    label: 'Icon',
    min: 91,
    max: 99,
    frame: 'linear-gradient(160deg, #ffffff 0%, #f2f0ea 22%, #d8d2c4 48%, #b9ae95 72%, #ffffff 100%)',
    surface: 'linear-gradient(180deg, #f7f5f0 0%, #ddd7ca 100%)',
    ink: '#2f2a1e',
    inkSoft: '#6d6350',
    glow: '#ffffff',
    edge: '#efe9dc',
  },
}

/** Tier correspondente a um overall. */
export function tierForOvr(ovr: number): Tier {
  if (ovr >= TIER_THEMES.icon.min) return 'icon'
  if (ovr >= TIER_THEMES.gold.min) return 'gold'
  if (ovr >= TIER_THEMES.silver.min) return 'silver'
  return 'bronze'
}

export function themeForOvr(ovr: number): TierTheme {
  return TIER_THEMES[tierForOvr(ovr)]
}

/** Quantos pontos faltam para o proximo tier. null se ja e icon. */
export function pointsToNextTier(ovr: number): { tier: Tier; missing: number } | null {
  const order: Tier[] = ['bronze', 'silver', 'gold', 'icon']
  const current = order.indexOf(tierForOvr(ovr))
  if (current === order.length - 1) return null
  const next = order[current + 1]
  return { tier: next, missing: TIER_THEMES[next].min - ovr }
}

/** O tier subiu entre dois overalls? Usado para disparar a animacao. */
export function didTierUp(before: number, after: number): boolean {
  const order: Tier[] = ['bronze', 'silver', 'gold', 'icon']
  return order.indexOf(tierForOvr(after)) > order.indexOf(tierForOvr(before))
}

/** Chave da coluna de foto correspondente ao tier. */
export const TIER_PHOTO_FIELD: Record<Tier, 'photoBronze' | 'photoSilver' | 'photoGold' | 'photoIcon'> =
  {
    bronze: 'photoBronze',
    silver: 'photoSilver',
    gold: 'photoGold',
    icon: 'photoIcon',
  }
