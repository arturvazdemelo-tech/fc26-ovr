/**
 * Catalogo de PlayStyles do EA SPORTS FC 26.
 *
 * PlayStyles sao habilidades que mudam o comportamento do jogador em campo.
 * Um mesmo PlayStyle pode aparecer na versao normal ou na versao "+", que e a
 * forma turbinada dele. No jogo um jogador tem no maximo 5 normais e 2 "+".
 */

export const PLAYSTYLE_LIMIT = 5
export const PLAYSTYLE_PLUS_LIMIT = 2

export type PlayStyleCategory =
  | 'scoring'
  | 'passing'
  | 'ballControl'
  | 'defending'
  | 'physical'
  | 'goalkeeper'

export interface PlayStyle {
  id: string
  /** nome no jogo em portugues */
  pt: string
  /** nome original, util para quem joga em ingles */
  en: string
  category: PlayStyleCategory
  effect: string
  goalkeeperOnly?: boolean
}

export interface PlayStyleCategoryMeta {
  id: PlayStyleCategory
  label: string
  accent: string
}

export const PLAYSTYLE_CATEGORIES: PlayStyleCategoryMeta[] = [
  { id: 'scoring', label: 'Finalização', accent: '#f472b6' },
  { id: 'passing', label: 'Passe', accent: '#a78bfa' },
  { id: 'ballControl', label: 'Controle de bola', accent: '#fbbf24' },
  { id: 'defending', label: 'Defesa', accent: '#34d399' },
  { id: 'physical', label: 'Físico', accent: '#fb923c' },
  { id: 'goalkeeper', label: 'Goleiro', accent: '#60a5fa' },
]

export const PLAYSTYLES: PlayStyle[] = [
  // --------------------------------------------------- finalizacao
  {
    id: "acrobatic",
    pt: "Acrobata",
    en: "Acrobatic",
    category: "scoring",
    effect: "Voleios mais precisos e acesso a animações acrobáticas de voleio.",
  },
  {
    id: "chipShot",
    pt: "Cavadinha",
    en: "Chip Shot",
    category: "scoring",
    effect: "Cavadinhas executadas mais rápido e com maior precisão.",
  },
  {
    id: "deadBall",
    pt: "Bola Parada",
    en: "Dead Ball",
    category: "scoring",
    effect: "Bolas paradas com mais velocidade, curva e precisão, e linha de prévia mais longa.",
  },
  {
    id: "finesseShot",
    pt: "Chute Colocado",
    en: "Finesse Shot",
    category: "scoring",
    effect: "Chutes colocados mais rápidos, com mais curva e melhor precisão.",
  },
  {
    id: "gamechanger",
    pt: "Vanguarda",
    en: "Gamechanger",
    category: "scoring",
    effect: "Chutes de estilo e de trivela com mais precisão; no FC 26 é o que habilita o chute de trivela.",
  },
  {
    id: "lowDrivenShot",
    pt: "Chute Rasteiro",
    en: "Low Driven Shot",
    category: "scoring",
    effect: "Chutes rasteiros mais precisos, com bola mais rápida e execução mais ágil.",
  },
  {
    id: "powerShot",
    pt: "Pombo sem Asas",
    en: "Power Shot",
    category: "scoring",
    effect: "Superchutes carregados mais rápido e com mais velocidade de bola.",
  },
  {
    id: "precisionHeader",
    pt: "Cabeceio Preciso",
    en: "Precision Header",
    category: "scoring",
    effect: "Cabeceios com mais precisão e mais força.",
  },

  // --------------------------------------------------------- passe
  {
    id: "incisivePass",
    pt: "Passe Direto",
    en: "Incisive Pass",
    category: "passing",
    effect: "Bolas enfiadas mais exatas, passes de efeito com mais curva e passes precisos mais rápidos.",
  },
  {
    id: "inventive",
    pt: "Criativo",
    en: "Inventive",
    category: "passing",
    effect: "Passes de estilo e de trivela executados com mais precisão.",
  },
  {
    id: "longBallPass",
    pt: "Passe Longo",
    en: "Long Ball Pass",
    category: "passing",
    effect: "Passes por cima e enfiadas por cobertura mais precisos, mais rápidos e difíceis de interceptar.",
  },
  {
    id: "pingedPass",
    pt: "Passe Guiado",
    en: "Pinged Pass",
    category: "passing",
    effect: "Passes rasteiros viajam mais rápido sem atrapalhar o domínio de quem recebe.",
  },
  {
    id: "tikiTaka",
    pt: "Tiki-taka",
    en: "Tiki Taka",
    category: "passing",
    effect: "Passes rasteiros de primeira e de curta distância muito mais precisos, com calcanhares contextuais.",
  },
  {
    id: "whippedPass",
    pt: "Passe de GPS",
    en: "Whipped Pass",
    category: "passing",
    effect: "Cruzamentos mais precisos, mais rápidos e com mais curva.",
  },

  // ---------------------------------------------- controle de bola
  {
    id: "firstTouch",
    pt: "Domínio",
    en: "First Touch",
    category: "ballControl",
    effect: "Menos erro ao dominar a bola e transição mais rápida para a condução.",
  },
  {
    id: "pressProven",
    pt: "Cabeça Fria",
    en: "Press Proven",
    category: "ballControl",
    effect: "Bola colada no pé em trote e proteção de bola mais eficaz contra adversários fortes.",
  },
  {
    id: "rapid",
    pt: "Veloz",
    en: "Rapid",
    category: "ballControl",
    effect: "Mais velocidade de pique conduzindo e menos erro em adiantadas.",
  },
  {
    id: "technical",
    pt: "Técnica",
    en: "Technical",
    category: "ballControl",
    effect: "Mais velocidade no pique controlado e curvas abertas na condução com mais precisão.",
  },
  {
    id: "trickster",
    pt: "Malvadeza",
    en: "Trickster",
    category: "ballControl",
    effect: "Acesso a fintas exclusivas de toque e aéreas; na versão + também mais agilidade no drible lateral.",
  },

  // -------------------------------------------------------- defesa
  {
    id: "aerialFortress",
    pt: "Força Aérea",
    en: "Aerial Fortress",
    category: "defending",
    effect: "Saltos mais altos e mais presença física antes e durante duelos aéreos defensivos.",
  },
  {
    id: "anticipate",
    pt: "Antecipação",
    en: "Anticipate",
    category: "defending",
    effect: "Mais sucesso em divididas em pé e capacidade de parar a bola no próprio pé.",
  },
  {
    id: "block",
    pt: "Barreira",
    en: "Block",
    category: "defending",
    effect: "Mais alcance e mais chance de sucesso ao bloquear chutes e passes.",
  },
  {
    id: "intercept",
    pt: "Interceptação",
    en: "Intercept",
    category: "defending",
    effect: "Mais alcance e mais chance de manter a posse ao interceptar.",
  },
  {
    id: "jockey",
    pt: "Cercar",
    en: "Jockey",
    category: "defending",
    effect: "Mais velocidade máxima ao cercar em pique e transição melhor de cercar para correr.",
  },
  {
    id: "slideTackle",
    pt: "Carrinho Limpo",
    en: "Slide Tackle",
    category: "defending",
    effect: "Carrinhos param a bola no próprio pé; na versão + a cobertura do carrinho é bem maior.",
  },

  // -------------------------------------------------------- fisico
  {
    id: "bruiser",
    pt: "Xerife",
    en: "Bruiser",
    category: "physical",
    effect: "Mais força em divididas físicas.",
  },
  {
    id: "enforcer",
    pt: "Solidez",
    en: "Enforcer",
    category: "physical",
    effect: "Jogo de ombro na condução e proteção de bola mais eficazes.",
  },
  {
    id: "longThrow",
    pt: "Lateral Longo",
    en: "Long Throw",
    category: "physical",
    effect: "Arremessos laterais com mais força e alcance.",
  },
  {
    id: "quickStep",
    pt: "Pé de Vento",
    en: "Quick Step",
    category: "physical",
    effect: "Acelera mais rápido durante o pique explosivo.",
  },
  {
    id: "relentless",
    pt: "Incansável",
    en: "Relentless",
    category: "physical",
    effect: "Perde menos fôlego em jogo e recupera mais rápido, inclusive stamina de curto prazo no FC 26.",
  },

  // ------------------------------------------------------- goleiro
  {
    id: "crossClaimer",
    pt: "Saída Aérea",
    en: "Cross Claimer",
    category: "goalkeeper",
    effect: "Sai mais rápido e com mais leitura para cortar cruzamentos, com socos de maior alcance e força.",
    goalkeeperOnly: true,
  },
  {
    id: "deflector",
    pt: "Deflector",
    en: "Deflector",
    category: "goalkeeper",
    effect: "Rebate as defesas para áreas mais seguras com melhor controle da velocidade da bola.",
    goalkeeperOnly: true,
  },
  {
    id: "farReach",
    pt: "Braço Elástico",
    en: "Far Reach",
    category: "goalkeeper",
    effect: "Defesas com mergulho de maior alcance e animações de alcance estendido.",
    goalkeeperOnly: true,
  },
  {
    id: "farThrow",
    pt: "Arremesso Longo",
    en: "Far Throw",
    category: "goalkeeper",
    effect: "Arremessos de goleiro com mais velocidade e distância.",
    goalkeeperOnly: true,
  },
  {
    id: "footwork",
    pt: "Usa os Pés",
    en: "Footwork",
    category: "goalkeeper",
    effect: "Defesas com o pé mais rápidas e com mais alcance.",
    goalkeeperOnly: true,
  },
  {
    id: "rushOut",
    pt: "Sai que é Sua",
    en: "Rush Out",
    category: "goalkeeper",
    effect: "Sai mais rápido do gol e reage melhor a chutes em situações de mano a mano.",
    goalkeeperOnly: true,
  },
]

export const PLAYSTYLE_BY_ID: Record<string, PlayStyle> = Object.fromEntries(
  PLAYSTYLES.map((p) => [p.id, p]),
)

/** PlayStyles válidos para o tipo de jogador. */
export function availablePlayStyles(isGoalkeeper: boolean): PlayStyle[] {
  return PLAYSTYLES.filter((p) => (isGoalkeeper ? true : !p.goalkeeperOnly))
}

/** Remove ids que não servem para o tipo de jogador (ao alternar linha/goleiro). */
export function pruneForRole(ids: string[], isGoalkeeper: boolean): string[] {
  const allowed = new Set(availablePlayStyles(isGoalkeeper).map((p) => p.id))
  return ids.filter((id) => allowed.has(id))
}
