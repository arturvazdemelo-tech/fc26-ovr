import { describe, expect, it } from 'vitest'
import {
  ATTRIBUTE_GROUPS,
  ATTRIBUTE_KEYS,
  ATTRIBUTE_META,
  createDefaultAttributes,
  type Attributes,
} from './attributes'
import {
  FACE_STAT_WEIGHTS,
  GK_FACE_STAT_WEIGHTS,
  POSITIONS,
  POSITION_WEIGHTS,
  attributesWithoutPositionalWeight,
  bestPosition,
  calcAllPositions,
  calcFaceStats,
  calcGkFaceStats,
  calcPositionOvr,
  positionWeights,
  reputationBonus,
} from './ovr'

/** Preenche só os atributos citados; o resto fica em 1 para não poluir a conta. */
function build(values: Partial<Attributes>): Attributes {
  return { ...createDefaultAttributes(1), ...values }
}

// ------------------------------------------------------------- consistência

describe('catálogo de atributos', () => {
  it('tem 35 atributos: 29 de linha + 6 de goleiro', () => {
    expect(ATTRIBUTE_KEYS).toHaveLength(35)
  })

  it('todo atributo pertence a exatamente um grupo, e todo grupo só cita atributos válidos', () => {
    const fromGroups = ATTRIBUTE_GROUPS.flatMap((g) => g.attributes)
    expect(new Set(fromGroups).size).toBe(fromGroups.length)
    expect([...fromGroups].sort()).toEqual([...ATTRIBUTE_KEYS].sort())

    for (const group of ATTRIBUTE_GROUPS) {
      for (const key of group.attributes) {
        expect(ATTRIBUTE_META[key].group).toBe(group.id)
      }
    }
  })
})

describe('tabelas de peso', () => {
  it('toda posição soma exatamente 100 pontos', () => {
    for (const position of POSITIONS) {
      const total = Object.values(POSITION_WEIGHTS[position]).reduce((a, b) => a + b, 0)
      expect(total, `${position} não soma 100`).toBe(100)
    }
  })

  it('todo stat da carta soma exatamente 100 pontos', () => {
    for (const [stat, weights] of Object.entries(FACE_STAT_WEIGHTS)) {
      const total = Object.values(weights).reduce((a, b) => a + b, 0)
      expect(total, `${stat} não soma 100`).toBe(100)
    }
    for (const [stat, weights] of Object.entries(GK_FACE_STAT_WEIGHTS)) {
      const total = Object.values(weights).reduce((a, b) => a + b, 0)
      expect(total, `GK ${stat} não soma 100`).toBe(100)
    }
  })

  it('só usa nomes de atributo que existem', () => {
    const known = new Set<string>(ATTRIBUTE_KEYS)
    for (const position of POSITIONS) {
      for (const key of Object.keys(POSITION_WEIGHTS[position])) {
        expect(known.has(key), `${position} cita atributo desconhecido: ${key}`).toBe(true)
      }
    }
  })

  it('normaliza cada posição para frações que somam 1', () => {
    for (const position of POSITIONS) {
      const total = [...positionWeights(position).values()].reduce((a, b) => a + b, 0)
      expect(total).toBeCloseTo(1, 10)
    }
  })

  it('as posições espelhadas têm exatamente os mesmos pesos', () => {
    expect(POSITION_WEIGHTS.LB).toEqual(POSITION_WEIGHTS.RB)
    expect(POSITION_WEIGHTS.LWB).toEqual(POSITION_WEIGHTS.RWB)
    expect(POSITION_WEIGHTS.LM).toEqual(POSITION_WEIGHTS.RM)
    expect(POSITION_WEIGHTS.LW).toEqual(POSITION_WEIGHTS.RW)
  })

  it('curve, faltas, equilíbrio, pênaltis, compostura e velocidade de goleiro não pesam em nenhuma posição', () => {
    expect(attributesWithoutPositionalWeight(ATTRIBUTE_KEYS).sort()).toEqual(
      ['balance', 'composure', 'curve', 'freeKickAccuracy', 'gkSpeed', 'penalties'].sort(),
    )
  })
})

// ------------------------------------- validação contra cartas reais do jogo

describe('stats da carta contra jogadores reais', () => {
  it('Mbappé, FC 26', () => {
    const attrs = build({
      acceleration: 92,
      sprintSpeed: 96,
      finishing: 92,
      shotPower: 88,
      longShots: 83,
      positioning: 92,
      volleys: 84,
      penalties: 80,
      shortPassing: 85,
      vision: 83,
      crossing: 78,
      longPassing: 71,
      curve: 80,
      freeKickAccuracy: 69,
      dribbling: 92,
      ballControl: 93,
      agility: 93,
      balance: 82,
      defensiveAwareness: 26,
      standingTackle: 34,
      interceptions: 38,
      headingAccuracy: 78,
      slidingTackle: 32,
      strength: 77,
      stamina: 83,
      aggression: 61,
      jumping: 90,
    })
    const s = calcFaceStats(attrs)
    expect(s.dribbling).toBe(92)
    expect(s.defending).toBe(37)
    expect(s.physicality).toBe(76)
  })

  it('De Bruyne, FC 26', () => {
    const attrs = build({
      acceleration: 65,
      sprintSpeed: 66,
      dribbling: 85,
      ballControl: 89,
      agility: 68,
      balance: 66,
      defensiveAwareness: 65,
      standingTackle: 70,
      interceptions: 65,
      headingAccuracy: 55,
      slidingTackle: 55,
      strength: 74,
      stamina: 66,
      aggression: 73,
      jumping: 70,
    })
    const s = calcFaceStats(attrs)
    expect(s.pace).toBe(66)
    expect(s.dribbling).toBe(84)
    // 64,5 arredonda para 65 — prova que o arredondamento é half-up, não floor
    expect(s.defending).toBe(65)
    expect(s.physicality).toBe(72)
  })

  it('Kimmich, FC 26', () => {
    const attrs = build({
      acceleration: 75,
      sprintSpeed: 70,
      dribbling: 82,
      ballControl: 86,
      agility: 83,
      balance: 84,
      defensiveAwareness: 82,
      standingTackle: 86,
      interceptions: 85,
      headingAccuracy: 72,
      slidingTackle: 85,
      strength: 69,
      stamina: 92,
      aggression: 89,
      jumping: 77,
    })
    const s = calcFaceStats(attrs)
    expect(s.pace).toBe(72)
    expect(s.dribbling).toBe(84)
    expect(s.defending).toBe(83)
    expect(s.physicality).toBe(79)
  })

  it('Haaland, FC 26', () => {
    const attrs = build({
      acceleration: 79,
      sprintSpeed: 92,
      defensiveAwareness: 38,
      standingTackle: 47,
      interceptions: 43,
      headingAccuracy: 83,
      slidingTackle: 29,
      strength: 93,
      stamina: 76,
      aggression: 88,
      jumping: 92,
    })
    const s = calcFaceStats(attrs)
    expect(s.pace).toBe(86)
    expect(s.defending).toBe(45)
    expect(s.physicality).toBe(88)
  })

  it('Messi, FIFA 20 — os seis números de uma vez', () => {
    const attrs = build({
      acceleration: 91,
      sprintSpeed: 84,
      positioning: 94,
      finishing: 95,
      shotPower: 86,
      longShots: 94,
      volleys: 88,
      penalties: 75,
      vision: 94,
      crossing: 88,
      freeKickAccuracy: 94,
      shortPassing: 92,
      longPassing: 92,
      curve: 93,
      agility: 93,
      balance: 95,
      ballControl: 96,
      dribbling: 97,
      interceptions: 40,
      headingAccuracy: 70,
      defensiveAwareness: 33,
      standingTackle: 37,
      slidingTackle: 26,
      jumping: 68,
      stamina: 75,
      strength: 68,
      aggression: 48,
    })
    expect(calcFaceStats(attrs)).toEqual({
      pace: 87,
      shooting: 92,
      passing: 92,
      dribbling: 96,
      defending: 39,
      physicality: 66,
    })
  })
})

describe('carta de goleiro', () => {
  it('é identidade pura, e a velocidade vem de gkSpeed e não da aceleração', () => {
    // Courtois, FIFA 23: SPD 52 na carta, com aceleração 42 e velocidade 52.
    // A fórmula de ritmo daria 0,45×42 + 0,55×52 = 47,5 — o que provaria o contrário.
    const attrs = build({
      gkDiving: 84,
      gkHandling: 89,
      gkKicking: 75,
      gkReflexes: 90,
      gkPositioning: 89,
      gkSpeed: 52,
      acceleration: 42,
      sprintSpeed: 52,
    })
    expect(calcGkFaceStats(attrs)).toEqual({
      diving: 84,
      handling: 89,
      kicking: 75,
      reflexes: 90,
      speed: 52,
      positioning: 89,
    })
  })
})

// ------------------------------------------------------------------- OVR

describe('OVR por posição', () => {
  it('reproduz o exemplo do Van Dijk (zagueiro, FIFA 20)', () => {
    // Média ponderada publicada: 87,66 → 88. Os pesos do blueprint são um pouco
    // diferentes dos usados naquele exemplo, então checamos a vizinhança.
    const attrs = build({
      defensiveAwareness: 91,
      standingTackle: 92,
      slidingTackle: 86,
      headingAccuracy: 86,
      strength: 92,
      aggression: 82,
      interceptions: 90,
      shortPassing: 79,
      ballControl: 76,
      reactions: 88,
      jumping: 90,
      sprintSpeed: 76,
    })
    const cb = calcPositionOvr(attrs, 'CB')
    expect(cb.base).toBeGreaterThanOrEqual(86)
    expect(cb.base).toBeLessThanOrEqual(90)
  })

  it('um jogador com tudo em 99 tira 99 em toda posição', () => {
    const attrs = createDefaultAttributes(99)
    for (const r of calcAllPositions(attrs)) expect(r.ovr).toBe(99)
  })

  it('um jogador com tudo em 1 tira 1 em toda posição', () => {
    const attrs = createDefaultAttributes(1)
    for (const r of calcAllPositions(attrs)) expect(r.ovr).toBe(1)
  })

  it('devolve as 15 posições, ordenadas do maior para o menor', () => {
    const results = calcAllPositions(createDefaultAttributes(60))
    expect(results).toHaveLength(15)
    for (let i = 1; i < results.length; i++) {
      expect(results[i - 1].ovr).toBeGreaterThanOrEqual(results[i].ovr)
    }
  })

  it('um atacante puro pontua muito mais no ataque do que na zaga', () => {
    const attrs = build({
      finishing: 94,
      positioning: 93,
      ballControl: 88,
      headingAccuracy: 90,
      shotPower: 92,
      reactions: 91,
      dribbling: 85,
      sprintSpeed: 90,
      strength: 86,
      shortPassing: 78,
      acceleration: 88,
      longShots: 85,
      volleys: 87,
    })
    const st = calcPositionOvr(attrs, 'ST').ovr
    const cb = calcPositionOvr(attrs, 'CB').ovr
    expect(st).toBeGreaterThan(cb + 30)
  })

  it('os atributos de goleiro não vazam para as posições de linha', () => {
    const base = createDefaultAttributes(50)
    const withGk: Attributes = {
      ...base,
      gkDiving: 99,
      gkHandling: 99,
      gkKicking: 99,
      gkPositioning: 99,
      gkReflexes: 99,
      gkSpeed: 99,
    }
    for (const position of POSITIONS) {
      if (position === 'GK') continue
      expect(calcPositionOvr(base, position).ovr).toBe(calcPositionOvr(withGk, position).ovr)
    }
    expect(calcPositionOvr(withGk, 'GK').ovr).toBeGreaterThan(calcPositionOvr(base, 'GK').ovr)
  })
})

describe('reputação internacional', () => {
  it('1 e 2 estrelas nunca dão bônus', () => {
    for (const base of [10, 30, 45, 60, 70, 85, 99]) {
      expect(reputationBonus(base, 1)).toBe(0)
      expect(reputationBonus(base, 2)).toBe(0)
    }
  })

  it('o bônus depende da faixa do rating base, não só das estrelas', () => {
    expect(reputationBonus(40, 5)).toBe(1)
    expect(reputationBonus(60, 5)).toBe(2)
    expect(reputationBonus(80, 5)).toBe(3)
    expect(reputationBonus(80, 4)).toBe(2)
    expect(reputationBonus(80, 3)).toBe(1)
    expect(reputationBonus(20, 5)).toBe(0)
  })

  it('entra no OVR final somando ao rating base', () => {
    const attrs = createDefaultAttributes(80)
    const semRep = calcPositionOvr(attrs, 'ST', { internationalReputation: 1 })
    const comRep = calcPositionOvr(attrs, 'ST', { internationalReputation: 5 })
    expect(comRep.ovr).toBe(semRep.ovr + 3)
    expect(comRep.bonus).toBe(3)
  })
})

describe('potencial como teto', () => {
  it('corta o OVR e sinaliza que cortou', () => {
    const attrs = createDefaultAttributes(90)
    const semTeto = calcPositionOvr(attrs, 'ST', { internationalReputation: 5 })
    expect(semTeto.cappedByPotential).toBe(false)

    const comTeto = calcPositionOvr(attrs, 'ST', { internationalReputation: 5, potential: 85 })
    expect(comTeto.ovr).toBe(85)
    expect(comTeto.cappedByPotential).toBe(true)
  })

  it('não interfere quando o potencial é maior que o OVR', () => {
    const attrs = createDefaultAttributes(70)
    const a = calcPositionOvr(attrs, 'CM', { potential: 99 })
    const b = calcPositionOvr(attrs, 'CM')
    expect(a.ovr).toBe(b.ovr)
  })
})

describe('melhor posição', () => {
  it('goleiro só compete com goleiro', () => {
    const attrs = build({
      gkDiving: 88,
      gkHandling: 86,
      gkKicking: 70,
      gkPositioning: 87,
      gkReflexes: 89,
      gkSpeed: 55,
      reactions: 85,
      finishing: 99,
      positioning: 99,
    })
    expect(bestPosition(attrs, { isGoalkeeper: true }).position).toBe('GK')
    expect(bestPosition(attrs, { isGoalkeeper: false }).position).not.toBe('GK')
  })
})
