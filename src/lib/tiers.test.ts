import { describe, expect, it } from 'vitest'
import {
  TIERS,
  TIER_PHOTO_FIELD,
  TIER_THEMES,
  didTierUp,
  pointsToNextTier,
  themeForOvr,
  tierForOvr,
} from './tiers'
import {
  PLAYSTYLES,
  PLAYSTYLE_CATEGORIES,
  PLAYSTYLE_LIMIT,
  PLAYSTYLE_PLUS_LIMIT,
  availablePlayStyles,
  pruneForRole,
} from './playstyles'

describe('acabamento da carta', () => {
  it('respeita as faixas combinadas', () => {
    expect(tierForOvr(0)).toBe('bronze')
    expect(tierForOvr(60)).toBe('bronze')
    expect(tierForOvr(61)).toBe('silver')
    expect(tierForOvr(75)).toBe('silver')
    expect(tierForOvr(76)).toBe('gold')
    expect(tierForOvr(90)).toBe('gold')
    expect(tierForOvr(91)).toBe('icon')
    expect(tierForOvr(99)).toBe('icon')
  })

  it('cobre todo o intervalo de 0 a 99 sem buraco nem sobreposição', () => {
    for (let ovr = 0; ovr <= 99; ovr++) {
      const theme = themeForOvr(ovr)
      expect(ovr, `ovr ${ovr} caiu em ${theme.id} indevidamente`).toBeGreaterThanOrEqual(theme.min)
      expect(ovr).toBeLessThanOrEqual(theme.max)
    }
  })

  it('as faixas são contíguas', () => {
    const order = [...TIERS]
    for (let i = 1; i < order.length; i++) {
      expect(TIER_THEMES[order[i]].min).toBe(TIER_THEMES[order[i - 1]].max + 1)
    }
  })

  it('cada acabamento tem um campo de foto próprio', () => {
    const fields = TIERS.map((t) => TIER_PHOTO_FIELD[t])
    expect(new Set(fields).size).toBe(TIERS.length)
  })
})

describe('detecção de evolução', () => {
  it('acusa apenas quando cruza a faixa para cima', () => {
    expect(didTierUp(60, 61)).toBe(true)
    expect(didTierUp(75, 76)).toBe(true)
    expect(didTierUp(90, 91)).toBe(true)
    expect(didTierUp(59, 60)).toBe(false)
    expect(didTierUp(61, 75)).toBe(false)
  })

  it('não acusa quando o overall cai de faixa', () => {
    expect(didTierUp(61, 60)).toBe(false)
    expect(didTierUp(91, 70)).toBe(false)
  })

  it('acusa mesmo pulando duas faixas de uma vez', () => {
    expect(didTierUp(55, 80)).toBe(true)
    expect(didTierUp(50, 95)).toBe(true)
  })
})

describe('quanto falta para o próximo acabamento', () => {
  it('calcula a diferença certa', () => {
    expect(pointsToNextTier(60)).toEqual({ tier: 'silver', missing: 1 })
    expect(pointsToNextTier(70)).toEqual({ tier: 'gold', missing: 6 })
    expect(pointsToNextTier(88)).toEqual({ tier: 'icon', missing: 3 })
  })

  it('devolve nulo quando já é icon', () => {
    expect(pointsToNextTier(91)).toBeNull()
    expect(pointsToNextTier(99)).toBeNull()
  })
})

describe('catálogo de PlayStyles', () => {
  it('tem os 36 do FC 26', () => {
    expect(PLAYSTYLES).toHaveLength(36)
  })

  it('não repete id', () => {
    const ids = PLAYSTYLES.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('todo PlayStyle cai numa categoria conhecida e tem os dois nomes', () => {
    const known = new Set(PLAYSTYLE_CATEGORIES.map((c) => c.id))
    for (const p of PLAYSTYLES) {
      expect(known.has(p.category), `${p.id} tem categoria inválida`).toBe(true)
      expect(p.pt.length, `${p.id} sem nome em português`).toBeGreaterThan(0)
      expect(p.en.length, `${p.id} sem nome em inglês`).toBeGreaterThan(0)
      expect(p.effect.length, `${p.id} sem descrição`).toBeGreaterThan(0)
    }
  })

  it('são 6 exclusivos de goleiro e 30 de linha', () => {
    const gk = PLAYSTYLES.filter((p) => p.goalkeeperOnly)
    expect(gk).toHaveLength(6)
    expect(PLAYSTYLES.length - gk.length).toBe(30)
  })

  it('jogador de linha não enxerga os de goleiro, mas goleiro enxerga tudo', () => {
    // no jogo o goleiro também pode carregar PlayStyles de linha
    expect(availablePlayStyles(false)).toHaveLength(30)
    expect(availablePlayStyles(true)).toHaveLength(36)
  })

  it('trocar para jogador de linha descarta os PlayStyles de goleiro', () => {
    const escolhas = ['finesseShot', 'footwork', 'rapid', 'farReach']
    expect(pruneForRole(escolhas, false)).toEqual(['finesseShot', 'rapid'])
    expect(pruneForRole(escolhas, true)).toEqual(escolhas)
  })

  it('os limites são os combinados: 5 normais e 2 mais', () => {
    expect(PLAYSTYLE_LIMIT).toBe(5)
    expect(PLAYSTYLE_PLUS_LIMIT).toBe(2)
  })

  it('as traduções oficiais que costumam sair erradas por aí estão certas', () => {
    const byId = Object.fromEntries(PLAYSTYLES.map((p) => [p.id, p]))
    // a EA traduziu Power Shot como "Pombo sem Asas", não "Chute Forte"
    expect(byId.powerShot.pt).toBe('Pombo sem Asas')
    expect(byId.quickStep.pt).toBe('Pé de Vento')
    expect(byId.trickster.pt).toBe('Malvadeza')
    // Acrobatic saiu de Físico e virou Finalização no FC 26
    expect(byId.acrobatic.category).toBe('scoring')
  })
})
