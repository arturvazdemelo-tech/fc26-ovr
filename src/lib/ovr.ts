/**
 * Motor de calculo do Overall (OVR) do EA SPORTS FC 26.
 *
 * A EA nunca publicou a formula. O que existe -- e o que este arquivo implementa --
 * e a engenharia reversa da comunidade, consolidada de duas frentes independentes:
 *
 *  1. Os 6 numeros da carta (PAC/SHO/PAS/DRI/DEF/PHY) sao medias ponderadas fixas
 *     dos atributos individuais. Esses pesos estao CONFIRMADOS: reproduzem ao ponto
 *     exato as cartas reais de FC 26, FC 24, FIFA 23, 22 e 20 (ver /metodologia).
 *
 *  2. O OVR por posicao e outra media ponderada, com um subconjunto diferente de
 *     atributos por posicao. Esses pesos sao os do blueprint do sofifa -- a unica
 *     tabela literal e auditavel que existe em codigo aberto. E de FIFA 18, e a EA
 *     mexe nesses coeficientes entre edicoes, entao trate como APROXIMACAO BOA,
 *     nao como verdade absoluta do FC 26.
 *
 * Ver /metodologia no app para a discussao honesta de precisao e limites.
 */

import type { AttributeKey, Attributes, FaceStatKey } from './attributes'

// ---------------------------------------------------------------- posicoes

export const POSITIONS = [
  'GK',
  'CB',
  'RB',
  'LB',
  'RWB',
  'LWB',
  'CDM',
  'CM',
  'CAM',
  'RM',
  'LM',
  'RW',
  'LW',
  'CF',
  'ST',
] as const

export type Position = (typeof POSITIONS)[number]

export type PositionLine = 'Goleiro' | 'Defesa' | 'Meio-campo' | 'Ataque'

export interface PositionMeta {
  id: Position
  /** Sigla usada no Brasil */
  labelPt: string
  /** Nome por extenso */
  name: string
  line: PositionLine
  /** posicao no campo em % (x = largura, y = profundidade) para o mapa */
  x: number
  y: number
}

export const POSITION_META: Record<Position, PositionMeta> = {
  GK: { id: 'GK', labelPt: 'GOL', name: 'Goleiro', line: 'Goleiro', x: 50, y: 94 },
  CB: { id: 'CB', labelPt: 'ZAG', name: 'Zagueiro', line: 'Defesa', x: 50, y: 79 },
  RB: { id: 'RB', labelPt: 'LD', name: 'Lateral-direito', line: 'Defesa', x: 84, y: 78 },
  LB: { id: 'LB', labelPt: 'LE', name: 'Lateral-esquerdo', line: 'Defesa', x: 16, y: 78 },
  RWB: { id: 'RWB', labelPt: 'ALD', name: 'Ala-direito', line: 'Defesa', x: 88, y: 63 },
  LWB: { id: 'LWB', labelPt: 'ALE', name: 'Ala-esquerdo', line: 'Defesa', x: 12, y: 63 },
  CDM: { id: 'CDM', labelPt: 'VOL', name: 'Volante', line: 'Meio-campo', x: 50, y: 63 },
  CM: { id: 'CM', labelPt: 'MC', name: 'Meia-central', line: 'Meio-campo', x: 50, y: 49 },
  CAM: { id: 'CAM', labelPt: 'MEI', name: 'Meia-atacante', line: 'Meio-campo', x: 50, y: 34 },
  RM: { id: 'RM', labelPt: 'MD', name: 'Meia-direita', line: 'Meio-campo', x: 86, y: 46 },
  LM: { id: 'LM', labelPt: 'ME', name: 'Meia-esquerda', line: 'Meio-campo', x: 14, y: 46 },
  RW: { id: 'RW', labelPt: 'PD', name: 'Ponta-direita', line: 'Ataque', x: 82, y: 24 },
  LW: { id: 'LW', labelPt: 'PE', name: 'Ponta-esquerda', line: 'Ataque', x: 18, y: 24 },
  CF: { id: 'CF', labelPt: 'SA', name: 'Segundo atacante', line: 'Ataque', x: 50, y: 20 },
  ST: { id: 'ST', labelPt: 'ATA', name: 'Centroavante', line: 'Ataque', x: 50, y: 8 },
}

// ------------------------------------------------- pesos dos 6 stats da carta

/**
 * Como os 6 numeros grandes da carta saem dos atributos individuais.
 * Valores em pontos percentuais; normalizados em tempo de execucao.
 *
 * CONFIRMADOS numericamente: reproduzem exatamente as cartas de Mbappe, De Bruyne,
 * Kimmich e Haaland no FC 26, e de Messi no FIFA 20 e 22.
 *
 * Reactions e Composure aparecem no grupo Drible da base de dados mas tem peso 0
 * na carta -- eles mexem no OVR e na jogabilidade, nao no numero DRI.
 */
export const FACE_STAT_WEIGHTS: Record<FaceStatKey, Partial<Record<AttributeKey, number>>> = {
  pace: {
    acceleration: 45,
    sprintSpeed: 55,
  },
  shooting: {
    finishing: 45,
    shotPower: 20,
    longShots: 20,
    positioning: 5,
    volleys: 5,
    penalties: 5,
  },
  passing: {
    shortPassing: 35,
    vision: 20,
    crossing: 20,
    longPassing: 15,
    curve: 5,
    freeKickAccuracy: 5,
  },
  dribbling: {
    dribbling: 50,
    ballControl: 35,
    agility: 10,
    balance: 5,
  },
  defending: {
    defensiveAwareness: 30,
    standingTackle: 30,
    interceptions: 20,
    headingAccuracy: 10,
    slidingTackle: 10,
  },
  physicality: {
    strength: 50,
    stamina: 25,
    aggression: 20,
    jumping: 5,
  },
}

/**
 * Os 6 numeros da carta de goleiro sao identidade pura -- cada um vem 100% do
 * atributo de mesmo nome. Em especial, SPE vem de `gkSpeed`, um atributo proprio
 * do goleiro: NAO e a media de aceleracao com velocidade.
 *
 * Prova: Courtois no FIFA 23 tem SPD 52 na carta, com gkSpeed 52 -- mas
 * aceleracao 42 e velocidade 52, que pela formula de ritmo dariam 47,5.
 */
export const GK_FACE_STAT_WEIGHTS: Record<string, Partial<Record<AttributeKey, number>>> = {
  diving: { gkDiving: 100 },
  handling: { gkHandling: 100 },
  kicking: { gkKicking: 100 },
  reflexes: { gkReflexes: 100 },
  speed: { gkSpeed: 100 },
  positioning: { gkPositioning: 100 },
}

// ------------------------------------------------------- pesos por posicao

/**
 * Peso de cada atributo no OVR de cada posicao, em pontos percentuais.
 *
 * Fonte: `position_rating_blueprint.json` do calculador do sofifa (port aberto em
 * kevinheavey/fifa18_player_rating_calculator), conferido contra o JS original.
 * Todas as 11 tabelas somam exatamente 100.
 *
 * O nome antigo `marking` foi remapeado para `defensiveAwareness`, que e como o
 * mesmo atributo se chama desde o FIFA 22.
 */
export const POSITION_WEIGHTS: Record<Position, Partial<Record<AttributeKey, number>>> = {
  GK: {
    gkDiving: 21,
    gkHandling: 21,
    gkPositioning: 21,
    gkReflexes: 21,
    reactions: 11,
    gkKicking: 5,
  },

  CB: {
    standingTackle: 17,
    defensiveAwareness: 14,
    interceptions: 13,
    strength: 10,
    headingAccuracy: 10,
    slidingTackle: 10,
    aggression: 7,
    reactions: 5,
    shortPassing: 5,
    ballControl: 4,
    jumping: 3,
    sprintSpeed: 2,
  },

  RB: {
    slidingTackle: 14,
    interceptions: 12,
    standingTackle: 11,
    crossing: 9,
    stamina: 8,
    reactions: 8,
    defensiveAwareness: 8,
    sprintSpeed: 7,
    ballControl: 7,
    shortPassing: 7,
    acceleration: 5,
    headingAccuracy: 4,
  },

  RWB: {
    interceptions: 12,
    crossing: 12,
    slidingTackle: 11,
    stamina: 10,
    shortPassing: 10,
    reactions: 8,
    ballControl: 8,
    standingTackle: 8,
    defensiveAwareness: 7,
    sprintSpeed: 6,
    acceleration: 4,
    dribbling: 4,
  },

  CDM: {
    interceptions: 14,
    shortPassing: 14,
    standingTackle: 12,
    ballControl: 10,
    longPassing: 10,
    defensiveAwareness: 9,
    reactions: 7,
    stamina: 6,
    aggression: 5,
    slidingTackle: 5,
    strength: 4,
    vision: 4,
  },

  CM: {
    shortPassing: 17,
    ballControl: 14,
    vision: 13,
    longPassing: 13,
    reactions: 8,
    dribbling: 7,
    stamina: 6,
    positioning: 6,
    interceptions: 5,
    standingTackle: 5,
    longShots: 4,
    finishing: 2,
  },

  CAM: {
    shortPassing: 16,
    ballControl: 15,
    vision: 14,
    dribbling: 13,
    positioning: 9,
    reactions: 7,
    finishing: 7,
    longShots: 5,
    acceleration: 4,
    longPassing: 4,
    sprintSpeed: 3,
    agility: 3,
  },

  RM: {
    dribbling: 15,
    ballControl: 13,
    shortPassing: 11,
    crossing: 10,
    positioning: 8,
    acceleration: 7,
    reactions: 7,
    vision: 7,
    sprintSpeed: 6,
    finishing: 6,
    stamina: 5,
    longPassing: 5,
  },

  RW: {
    dribbling: 16,
    ballControl: 14,
    finishing: 10,
    positioning: 9,
    crossing: 9,
    shortPassing: 9,
    acceleration: 7,
    reactions: 7,
    sprintSpeed: 6,
    vision: 6,
    longShots: 4,
    agility: 3,
  },

  CF: {
    ballControl: 15,
    dribbling: 14,
    positioning: 13,
    finishing: 11,
    reactions: 9,
    shortPassing: 9,
    vision: 8,
    acceleration: 5,
    sprintSpeed: 5,
    shotPower: 5,
    longShots: 4,
    headingAccuracy: 2,
  },

  ST: {
    finishing: 18,
    positioning: 13,
    ballControl: 10,
    headingAccuracy: 10,
    shotPower: 10,
    reactions: 8,
    dribbling: 7,
    sprintSpeed: 5,
    strength: 5,
    shortPassing: 5,
    acceleration: 4,
    longShots: 3,
    volleys: 2,
  },

  // Espelhos: o lado do campo nao altera os pesos, so a inclinacao do pe.
  LB: {},
  LWB: {},
  LM: {},
  LW: {},
}

POSITION_WEIGHTS.LB = POSITION_WEIGHTS.RB
POSITION_WEIGHTS.LWB = POSITION_WEIGHTS.RWB
POSITION_WEIGHTS.LM = POSITION_WEIGHTS.RM
POSITION_WEIGHTS.LW = POSITION_WEIGHTS.RW

// ------------------------------------------------------------------ calculo

type WeightMap = Partial<Record<AttributeKey, number>>

/** Converte pontos brutos em fracoes que somam exatamente 1. */
export function normalizeWeights(weights: WeightMap): Map<AttributeKey, number> {
  const entries = Object.entries(weights) as [AttributeKey, number][]
  const total = entries.reduce((acc, [, w]) => acc + w, 0)
  if (total <= 0) return new Map()
  return new Map(entries.map(([k, w]) => [k, w / total]))
}

const weightCache = new Map<string, Map<AttributeKey, number>>()

/** Pesos normalizados de uma posicao (memoizado). */
export function positionWeights(position: Position): Map<AttributeKey, number> {
  const cached = weightCache.get(position)
  if (cached) return cached
  const normalized = normalizeWeights(POSITION_WEIGHTS[position])
  weightCache.set(position, normalized)
  return normalized
}

function weightedAverage(attrs: Attributes, weights: Map<AttributeKey, number>): number {
  let sum = 0
  for (const [key, weight] of weights) sum += (attrs[key] ?? 0) * weight
  return sum
}

// ---------------------------------------------------- reputacao internacional

/**
 * O bonus de Reputacao Internacional nao e linear: depende TANTO das estrelas
 * QUANTO da media ponderada ja arredondada. Um jogador 5 estrelas com base 40
 * ganha +1; com base 80 ganha +3.
 *
 * 1 e 2 estrelas nunca dao bonus. O maximo e +3.
 */
const REPUTATION_TABLE: { min: number; max: number; bonus: [number, number, number, number, number] }[] =
  [
    { min: 1, max: 28, bonus: [0, 0, 0, 0, 0] },
    { min: 29, max: 33, bonus: [0, 0, 0, 0, 1] },
    { min: 34, max: 49, bonus: [0, 0, 0, 1, 1] },
    { min: 50, max: 66, bonus: [0, 0, 1, 1, 2] },
    { min: 67, max: 74, bonus: [0, 0, 1, 2, 2] },
    { min: 75, max: 99, bonus: [0, 0, 1, 2, 3] },
  ]

/**
 * Bonus de reputacao para uma media ponderada ja arredondada.
 * @param baseRating media ponderada arredondada (1..99)
 * @param reputation estrelas de reputacao internacional (1..5)
 */
export function reputationBonus(baseRating: number, reputation: number): number {
  const stars = Math.min(5, Math.max(1, Math.round(reputation)))
  const row = REPUTATION_TABLE.find((r) => baseRating >= r.min && baseRating <= r.max)
  return row ? row.bonus[stars - 1] : 0
}

export interface OvrOptions {
  /** Estrelas de reputacao internacional, 1..5. Default 1 (sem bonus). */
  internationalReputation?: number
  /** Teto do OVR. Se informado, nenhuma posicao passa disso. */
  potential?: number | null
}

export interface PositionResult {
  position: Position
  meta: PositionMeta
  /** OVR final, com bonus, teto e arredondamento aplicados (1..99) */
  ovr: number
  /** media ponderada crua, sem arredondar */
  raw: number
  /** media ponderada arredondada, antes do bonus */
  base: number
  /** pontos vindos da reputacao internacional */
  bonus: number
  /** true se o potencial cortou o resultado */
  cappedByPotential: boolean
}

/** OVR de uma unica posicao. */
export function calcPositionOvr(
  attrs: Attributes,
  position: Position,
  options: OvrOptions = {},
): PositionResult {
  const raw = weightedAverage(attrs, positionWeights(position))
  const base = Math.min(99, Math.max(1, Math.round(raw)))
  const bonus = reputationBonus(base, options.internationalReputation ?? 1)

  const uncapped = base + bonus
  const ceiling = options.potential ?? 99
  const ovr = Math.min(99, Math.max(1, Math.min(uncapped, ceiling)))

  return {
    position,
    meta: POSITION_META[position],
    ovr,
    raw,
    base,
    bonus,
    cappedByPotential: uncapped > ceiling,
  }
}

/** OVR em todas as 15 posicoes, da melhor para a pior. */
export function calcAllPositions(attrs: Attributes, options: OvrOptions = {}): PositionResult[] {
  return POSITIONS.map((p) => calcPositionOvr(attrs, p, options)).sort((a, b) => {
    if (b.ovr !== a.ovr) return b.ovr - a.ovr
    return b.raw - a.raw
  })
}

/**
 * A melhor posicao do jogador.
 *
 * Goleiro e um universo a parte: os atributos de GK nao pontuam em nenhuma
 * posicao de linha e vice-versa, entao `isGoalkeeper` restringe a comparacao ao
 * conjunto certo em vez de deixar um zagueiro virar goleiro por acaso.
 */
export function bestPosition(
  attrs: Attributes,
  options: OvrOptions & { isGoalkeeper?: boolean } = {},
): PositionResult {
  const all = calcAllPositions(attrs, options)
  const pool =
    options.isGoalkeeper === true
      ? all.filter((r) => r.position === 'GK')
      : options.isGoalkeeper === false
        ? all.filter((r) => r.position !== 'GK')
        : all
  return pool[0] ?? all[0]
}

// ------------------------------------------------------------- stats da carta

export type FaceStats = Record<FaceStatKey, number>

export interface GkFaceStats {
  diving: number
  handling: number
  kicking: number
  reflexes: number
  speed: number
  positioning: number
}

const faceCache = new Map<string, Map<AttributeKey, number>>()

function cachedNormalize(cacheKey: string, weights: WeightMap): Map<AttributeKey, number> {
  const cached = faceCache.get(cacheKey)
  if (cached) return cached
  const normalized = normalizeWeights(weights)
  faceCache.set(cacheKey, normalized)
  return normalized
}

/** Os 6 numeros da carta de jogador de linha. */
export function calcFaceStats(attrs: Attributes): FaceStats {
  const out = {} as FaceStats
  for (const [stat, weights] of Object.entries(FACE_STAT_WEIGHTS) as [FaceStatKey, WeightMap][]) {
    const value = weightedAverage(attrs, cachedNormalize(`f:${stat}`, weights))
    out[stat] = Math.min(99, Math.max(1, Math.round(value)))
  }
  return out
}

/** Os 6 numeros da carta de goleiro. */
export function calcGkFaceStats(attrs: Attributes): GkFaceStats {
  const out = {} as Record<string, number>
  for (const [stat, weights] of Object.entries(GK_FACE_STAT_WEIGHTS)) {
    const value = weightedAverage(attrs, cachedNormalize(`g:${stat}`, weights))
    out[stat] = Math.min(99, Math.max(1, Math.round(value)))
  }
  return out as unknown as GkFaceStats
}

// ------------------------------------------------------------------ analise

export interface Contribution {
  key: AttributeKey
  weight: number
  value: number
  /** quantos pontos do OVR final este atributo entrega hoje */
  points: number
  /** quanto o OVR subiria se este atributo fosse a 99 */
  headroom: number
}

/**
 * Decompoe o OVR de uma posicao atributo por atributo. E o que responde
 * "onde eu ganho mais evoluindo 1 ponto?".
 */
export function explainPosition(attrs: Attributes, position: Position): Contribution[] {
  const weights = positionWeights(position)
  return [...weights.entries()]
    .map(([key, weight]) => ({
      key,
      weight,
      value: attrs[key],
      points: attrs[key] * weight,
      headroom: (99 - attrs[key]) * weight,
    }))
    .sort((a, b) => b.weight - a.weight)
}

/** Todas as posicoes em que o atributo pontua, com o peso em cada uma. */
export function positionsUsingAttribute(
  key: AttributeKey,
): { position: Position; weight: number }[] {
  return POSITIONS.map((p) => ({ position: p, weight: positionWeights(p).get(key) ?? 0 }))
    .filter((r) => r.weight > 0)
    .sort((a, b) => b.weight - a.weight)
}

/**
 * Atributos que nao entram no OVR de nenhuma posicao. Eles ainda importam --
 * mexem na jogabilidade e alguns entram nos 6 numeros da carta -- mas subir
 * qualquer um deles nao muda o overall em lugar nenhum.
 */
export function attributesWithoutPositionalWeight(keys: readonly AttributeKey[]): AttributeKey[] {
  return keys.filter((k) => POSITIONS.every((p) => !positionWeights(p).has(k)))
}
