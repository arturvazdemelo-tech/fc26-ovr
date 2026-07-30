/**
 * Catalogo completo dos atributos individuais do EA SPORTS FC 26.
 *
 * Cada um dos 6 stats principais da carta (PAC, SHO, PAS, DRI, DEF, PHY) e a media
 * ponderada de um conjunto de atributos individuais -- sao esses atributos individuais
 * que o usuario preenche, e nao os 6 agregados.
 */

export const ATTRIBUTE_KEYS = [
  // PACE
  'acceleration',
  'sprintSpeed',
  // SHOOTING
  'positioning',
  'finishing',
  'shotPower',
  'longShots',
  'volleys',
  'penalties',
  // PASSING
  'vision',
  'crossing',
  'freeKickAccuracy',
  'shortPassing',
  'longPassing',
  'curve',
  // DRIBBLING
  'agility',
  'balance',
  'reactions',
  'ballControl',
  'dribbling',
  'composure',
  // DEFENDING
  'interceptions',
  'headingAccuracy',
  'defensiveAwareness',
  'standingTackle',
  'slidingTackle',
  // PHYSICALITY
  'jumping',
  'stamina',
  'strength',
  'aggression',
  // GOALKEEPING
  'gkDiving',
  'gkHandling',
  'gkKicking',
  'gkPositioning',
  'gkReflexes',
  'gkSpeed',
] as const

export type AttributeKey = (typeof ATTRIBUTE_KEYS)[number]

/** Mapa atributo -> valor 1..99. Sempre completo (35 chaves: 29 de linha + 6 de goleiro). */
export type Attributes = Record<AttributeKey, number>

export type FaceStatKey =
  | 'pace'
  | 'shooting'
  | 'passing'
  | 'dribbling'
  | 'defending'
  | 'physicality'

export type GkFaceStatKey =
  | 'diving'
  | 'handling'
  | 'kicking'
  | 'reflexes'
  | 'speed'
  | 'gkPositioningFace'

export type GroupId = FaceStatKey | 'goalkeeping'

export interface AttributeMeta {
  key: AttributeKey
  /** Nome como aparece no jogo, em portugues */
  label: string
  /** Nome original em ingles (facilita quem joga com o jogo em ingles) */
  labelEn: string
  group: GroupId
  /** Explicacao curta do que o atributo faz em campo */
  help: string
}

export interface AttributeGroup {
  id: GroupId
  label: string
  short: string
  /** cor base do grupo (tailwind-friendly, usada em gradientes e barras) */
  accent: string
  attributes: AttributeKey[]
}

export const ATTRIBUTE_META: Record<AttributeKey, AttributeMeta> = {
  // ---------------------------------------------------------------- PACE
  acceleration: {
    key: 'acceleration',
    label: 'Aceleração',
    labelEn: 'Acceleration',
    group: 'pace',
    help: 'Velocidade com que o jogador atinge a velocidade máxima a partir da parada.',
  },
  sprintSpeed: {
    key: 'sprintSpeed',
    label: 'Velocidade',
    labelEn: 'Sprint Speed',
    group: 'pace',
    help: 'Velocidade máxima que o jogador atinge em corrida.',
  },

  // ---------------------------------------------------------------- SHOOTING
  positioning: {
    key: 'positioning',
    label: 'Posicionamento',
    labelEn: 'Att. Positioning',
    group: 'shooting',
    help: 'Faro de gol: capacidade de se posicionar para receber e finalizar.',
  },
  finishing: {
    key: 'finishing',
    label: 'Finalização',
    labelEn: 'Finishing',
    group: 'shooting',
    help: 'Precisão nas finalizações dentro e ao redor da área.',
  },
  shotPower: {
    key: 'shotPower',
    label: 'Força do chute',
    labelEn: 'Shot Power',
    group: 'shooting',
    help: 'Potência aplicada nas finalizações.',
  },
  longShots: {
    key: 'longShots',
    label: 'Chutes de longe',
    labelEn: 'Long Shots',
    group: 'shooting',
    help: 'Precisão em chutes de fora da área.',
  },
  volleys: {
    key: 'volleys',
    label: 'Voleio',
    labelEn: 'Volleys',
    group: 'shooting',
    help: 'Qualidade nas finalizações com a bola no ar.',
  },
  penalties: {
    key: 'penalties',
    label: 'Pênaltis',
    labelEn: 'Penalties',
    group: 'shooting',
    help: 'Precisão na cobrança de pênaltis.',
  },

  // ---------------------------------------------------------------- PASSING
  vision: {
    key: 'vision',
    label: 'Visão de jogo',
    labelEn: 'Vision',
    group: 'passing',
    help: 'Capacidade de enxergar e executar o passe difícil.',
  },
  crossing: {
    key: 'crossing',
    label: 'Cruzamento',
    labelEn: 'Crossing',
    group: 'passing',
    help: 'Precisão nos cruzamentos vindos das laterais.',
  },
  freeKickAccuracy: {
    key: 'freeKickAccuracy',
    label: 'Precisão em faltas',
    labelEn: 'FK Accuracy',
    group: 'passing',
    help: 'Precisão na cobrança de faltas.',
  },
  shortPassing: {
    key: 'shortPassing',
    label: 'Passe curto',
    labelEn: 'Short Passing',
    group: 'passing',
    help: 'Precisão nos passes de curta distância.',
  },
  longPassing: {
    key: 'longPassing',
    label: 'Passe longo',
    labelEn: 'Long Passing',
    group: 'passing',
    help: 'Precisão nos lançamentos e passes longos.',
  },
  curve: {
    key: 'curve',
    label: 'Efeito',
    labelEn: 'Curve',
    group: 'passing',
    help: 'Quanta curva o jogador imprime na bola em passes e chutes.',
  },

  // ---------------------------------------------------------------- DRIBBLING
  agility: {
    key: 'agility',
    label: 'Agilidade',
    labelEn: 'Agility',
    group: 'dribbling',
    help: 'Rapidez para mudar de direção e girar com a bola.',
  },
  balance: {
    key: 'balance',
    label: 'Equilíbrio',
    labelEn: 'Balance',
    group: 'dribbling',
    help: 'Resistência a perder o controle do corpo em disputas e mudanças de direção.',
  },
  reactions: {
    key: 'reactions',
    label: 'Reações',
    labelEn: 'Reactions',
    group: 'dribbling',
    help: 'Rapidez de resposta ao que acontece ao redor. Pesa em quase todas as posições.',
  },
  ballControl: {
    key: 'ballControl',
    label: 'Controle de bola',
    labelEn: 'Ball Control',
    group: 'dribbling',
    help: 'Qualidade do domínio ao receber e conduzir a bola.',
  },
  dribbling: {
    key: 'dribbling',
    label: 'Drible',
    labelEn: 'Dribbling',
    group: 'dribbling',
    help: 'Habilidade de conduzir a bola e passar pelo adversário.',
  },
  composure: {
    key: 'composure',
    label: 'Compostura',
    labelEn: 'Composure',
    group: 'dribbling',
    help: 'Frieza sob pressão — segura o tremor da mira em situações decisivas.',
  },

  // ---------------------------------------------------------------- DEFENDING
  interceptions: {
    key: 'interceptions',
    label: 'Interceptações',
    labelEn: 'Interceptions',
    group: 'defending',
    help: 'Capacidade de ler e cortar o passe adversário.',
  },
  headingAccuracy: {
    key: 'headingAccuracy',
    label: 'Cabeceio',
    labelEn: 'Heading Accuracy',
    group: 'defending',
    help: 'Precisão no jogo aéreo, tanto defensivo quanto ofensivo.',
  },
  defensiveAwareness: {
    key: 'defensiveAwareness',
    label: 'Consciência defensiva',
    labelEn: 'Def. Awareness',
    group: 'defending',
    help: 'Posicionamento defensivo e marcação. Substituiu a antiga "Marcação".',
  },
  standingTackle: {
    key: 'standingTackle',
    label: 'Desarme em pé',
    labelEn: 'Standing Tackle',
    group: 'defending',
    help: 'Eficiência no desarme sem ir ao chão.',
  },
  slidingTackle: {
    key: 'slidingTackle',
    label: 'Carrinho',
    labelEn: 'Sliding Tackle',
    group: 'defending',
    help: 'Eficiência no desarme com carrinho.',
  },

  // ---------------------------------------------------------------- PHYSICALITY
  jumping: {
    key: 'jumping',
    label: 'Impulsão',
    labelEn: 'Jumping',
    group: 'physicality',
    help: 'Altura que o jogador alcança no salto.',
  },
  stamina: {
    key: 'stamina',
    label: 'Fôlego',
    labelEn: 'Stamina',
    group: 'physicality',
    help: 'Quanto o jogador aguenta antes de cair de rendimento.',
  },
  strength: {
    key: 'strength',
    label: 'Força',
    labelEn: 'Strength',
    group: 'physicality',
    help: 'Poder físico em disputas de corpo e ombro a ombro.',
  },
  aggression: {
    key: 'aggression',
    label: 'Agressividade',
    labelEn: 'Aggression',
    group: 'physicality',
    help: 'Intensidade com que o jogador disputa e pressiona.',
  },

  // ---------------------------------------------------------------- GOALKEEPING
  gkDiving: {
    key: 'gkDiving',
    label: 'Elasticidade',
    labelEn: 'GK Diving',
    group: 'goalkeeping',
    help: 'Alcance do goleiro ao se esticar para a defesa.',
  },
  gkHandling: {
    key: 'gkHandling',
    label: 'Manejo',
    labelEn: 'GK Handling',
    group: 'goalkeeping',
    help: 'Segurança nas mãos: agarrar em vez de dar rebote.',
  },
  gkKicking: {
    key: 'gkKicking',
    label: 'Chute (GOL)',
    labelEn: 'GK Kicking',
    group: 'goalkeeping',
    help: 'Alcance e precisão do tiro de meta e da reposição com o pé.',
  },
  gkPositioning: {
    key: 'gkPositioning',
    label: 'Posicionamento (GOL)',
    labelEn: 'GK Positioning',
    group: 'goalkeeping',
    help: 'Leitura de jogada e colocação embaixo das traves.',
  },
  gkReflexes: {
    key: 'gkReflexes',
    label: 'Reflexos',
    labelEn: 'GK Reflexes',
    group: 'goalkeeping',
    help: 'Rapidez de reação nas defesas de curta distância.',
  },
  gkSpeed: {
    key: 'gkSpeed',
    label: 'Velocidade (GOL)',
    labelEn: 'GK Speed',
    group: 'goalkeeping',
    help: 'Rapidez para fechar o ângulo do atacante no mano a mano. É um atributo próprio do goleiro — não sai da aceleração nem da velocidade de corrida.',
  },
}

export const ATTRIBUTE_GROUPS: AttributeGroup[] = [
  {
    id: 'pace',
    label: 'Ritmo',
    short: 'RIT',
    accent: '#22d3ee',
    attributes: ['acceleration', 'sprintSpeed'],
  },
  {
    id: 'shooting',
    label: 'Finalização',
    short: 'FIN',
    accent: '#f472b6',
    attributes: ['positioning', 'finishing', 'shotPower', 'longShots', 'volleys', 'penalties'],
  },
  {
    id: 'passing',
    label: 'Passe',
    short: 'PAS',
    accent: '#a78bfa',
    attributes: ['vision', 'crossing', 'freeKickAccuracy', 'shortPassing', 'longPassing', 'curve'],
  },
  {
    id: 'dribbling',
    label: 'Drible',
    short: 'DRI',
    accent: '#fbbf24',
    attributes: ['agility', 'balance', 'reactions', 'ballControl', 'dribbling', 'composure'],
  },
  {
    id: 'defending',
    label: 'Defesa',
    short: 'DEF',
    accent: '#34d399',
    attributes: [
      'interceptions',
      'headingAccuracy',
      'defensiveAwareness',
      'standingTackle',
      'slidingTackle',
    ],
  },
  {
    id: 'physicality',
    label: 'Físico',
    short: 'FIS',
    accent: '#fb923c',
    attributes: ['jumping', 'stamina', 'strength', 'aggression'],
  },
  {
    id: 'goalkeeping',
    label: 'Goleiro',
    short: 'GOL',
    accent: '#60a5fa',
    attributes: ['gkDiving', 'gkHandling', 'gkKicking', 'gkPositioning', 'gkReflexes', 'gkSpeed'],
  },
]

/** Os 29 atributos de jogador de linha (tudo menos o grupo de goleiro). */
export const OUTFIELD_ATTRIBUTE_KEYS: AttributeKey[] = ATTRIBUTE_GROUPS.filter(
  (g) => g.id !== 'goalkeeping',
).flatMap((g) => g.attributes)

/** Os 6 atributos exclusivos de goleiro. */
export const GK_ATTRIBUTE_KEYS: AttributeKey[] =
  ATTRIBUTE_GROUPS.find((g) => g.id === 'goalkeeping')!.attributes

export function createDefaultAttributes(value = 50): Attributes {
  return Object.fromEntries(ATTRIBUTE_KEYS.map((k) => [k, value])) as Attributes
}

/** camelCase -> snake_case, para conversar com as colunas do Postgres. */
export function toSnakeCase(key: string): string {
  return key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)
}

export function toCamelCase(key: string): string {
  return key.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase())
}
