import {
  ATTRIBUTE_KEYS,
  createDefaultAttributes,
  toCamelCase,
  toSnakeCase,
  type AttributeKey,
  type Attributes,
} from './attributes'
import { bestPosition, calcAllPositions, calcFaceStats, calcGkFaceStats } from './ovr'
import { requireSupabase, supabase } from './supabase'

export interface PlayerInfo {
  name: string
  club: string
  nation: string
  age: number | null
  heightCm: number | null
  weightKg: number | null
  preferredFoot: 'Direito' | 'Esquerdo'
  weakFoot: number
  skillMoves: number
  internationalReputation: number
  isGoalkeeper: boolean
  /** Teto do OVR. null = sem teto. */
  potential: number | null
  /** ids de PlayStyles normais (máx. 5) */
  playstyles: string[]
  /** ids de PlayStyles+ (máx. 2) */
  playstylesPlus: string[]
  /** uma foto por acabamento de carta */
  photoBronze: string | null
  photoSilver: string | null
  photoGold: string | null
  photoIcon: string | null
}

export interface SavedPlayer extends PlayerInfo {
  id: string
  createdAt: string
  updatedAt: string
  attributes: Attributes
  bestPosition: string
  bestOvr: number
}

export const EMPTY_INFO: PlayerInfo = {
  name: '',
  club: '',
  nation: '',
  age: null,
  heightCm: null,
  weightKg: null,
  preferredFoot: 'Direito',
  weakFoot: 3,
  skillMoves: 3,
  internationalReputation: 1,
  isGoalkeeper: false,
  potential: null,
  playstyles: [],
  playstylesPlus: [],
  photoBronze: null,
  photoSilver: null,
  photoGold: null,
  photoIcon: null,
}

// -------------------------------------------------------------- serializacao

/** Monta o payload que as RPCs do Postgres esperam (snake_case). */
export function buildPayload(info: PlayerInfo, attrs: Attributes): Record<string, unknown> {
  const options = {
    internationalReputation: info.internationalReputation,
    potential: info.potential,
  }
  const results = calcAllPositions(attrs, options)
  const best = bestPosition(attrs, { ...options, isGoalkeeper: info.isGoalkeeper })

  const payload: Record<string, unknown> = {
    name: info.name.trim(),
    club: info.club.trim() || null,
    nation: info.nation.trim() || null,
    age: info.age,
    height_cm: info.heightCm,
    weight_kg: info.weightKg,
    preferred_foot: info.preferredFoot,
    weak_foot: info.weakFoot,
    skill_moves: info.skillMoves,
    international_reputation: info.internationalReputation,
    is_goalkeeper: info.isGoalkeeper,
    potential: info.potential,
    playstyles: info.playstyles.slice(0, 5),
    playstyles_plus: info.playstylesPlus.slice(0, 2),
    photo_bronze: info.photoBronze,
    photo_silver: info.photoSilver,
    photo_gold: info.photoGold,
    photo_icon: info.photoIcon,
    best_position: best.position,
    best_ovr: best.ovr,
    ovr_by_position: Object.fromEntries(results.map((r) => [r.position, r.ovr])),
    face_stats: info.isGoalkeeper ? calcGkFaceStats(attrs) : calcFaceStats(attrs),
  }

  for (const key of ATTRIBUTE_KEYS) payload[toSnakeCase(key)] = attrs[key]
  return payload
}

type Row = Record<string, unknown>

export function rowToPlayer(row: Row): SavedPlayer {
  const attrs = createDefaultAttributes()
  for (const key of ATTRIBUTE_KEYS) {
    const raw = row[toSnakeCase(key)]
    if (typeof raw === 'number') attrs[key] = raw
  }

  return {
    id: String(row.id),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at ?? row.created_at),
    name: String(row.name ?? ''),
    club: (row.club as string) ?? '',
    nation: (row.nation as string) ?? '',
    age: (row.age as number) ?? null,
    heightCm: (row.height_cm as number) ?? null,
    weightKg: (row.weight_kg as number) ?? null,
    preferredFoot: (row.preferred_foot as 'Direito' | 'Esquerdo') ?? 'Direito',
    weakFoot: (row.weak_foot as number) ?? 3,
    skillMoves: (row.skill_moves as number) ?? 3,
    internationalReputation: (row.international_reputation as number) ?? 1,
    isGoalkeeper: Boolean(row.is_goalkeeper),
    potential: (row.potential as number) ?? null,
    playstyles: (row.playstyles as string[]) ?? [],
    playstylesPlus: (row.playstyles_plus as string[]) ?? [],
    photoBronze: (row.photo_bronze as string) ?? null,
    photoSilver: (row.photo_silver as string) ?? null,
    photoGold: (row.photo_gold as string) ?? null,
    photoIcon: (row.photo_icon as string) ?? null,
    attributes: attrs,
    bestPosition: String(row.best_position ?? ''),
    bestOvr: Number(row.best_ovr ?? 0),
  }
}

// ------------------------------------------------------------- edit tokens
//
// Nao ha login. Quem cria um jogador recebe um token aleatorio, guardado no
// proprio navegador; so quem tem o token consegue editar ou apagar. O banco
// guarda apenas o hash.

const TOKEN_STORE = 'fc26.editTokens'

function readTokens(): Record<string, string> {
  if (typeof window === 'undefined') return {}
  try {
    return JSON.parse(window.localStorage.getItem(TOKEN_STORE) ?? '{}')
  } catch {
    return {}
  }
}

export function getEditToken(id: string): string | null {
  return readTokens()[id] ?? null
}

export function rememberEditToken(id: string, token: string): void {
  if (typeof window === 'undefined') return
  const all = readTokens()
  all[id] = token
  window.localStorage.setItem(TOKEN_STORE, JSON.stringify(all))
}

export function forgetEditToken(id: string): void {
  if (typeof window === 'undefined') return
  const all = readTokens()
  delete all[id]
  window.localStorage.setItem(TOKEN_STORE, JSON.stringify(all))
}

function newEditToken(): string {
  const bytes = new Uint8Array(24)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

// ------------------------------------------------------------------- CRUD

export async function createPlayer(info: PlayerInfo, attrs: Attributes): Promise<SavedPlayer> {
  const db = requireSupabase()
  const token = newEditToken()

  const { data, error } = await db.rpc('create_player', {
    p_payload: buildPayload(info, attrs),
    p_edit_token: token,
  })
  if (error) throw new Error(error.message)

  const player = rowToPlayer(data as Row)
  rememberEditToken(player.id, token)
  return player
}

export async function updatePlayer(
  id: string,
  info: PlayerInfo,
  attrs: Attributes,
): Promise<SavedPlayer> {
  const db = requireSupabase()
  const token = getEditToken(id)
  if (!token) throw new Error('Este jogador foi criado em outro navegador — você não pode editá-lo.')

  const { data, error } = await db.rpc('update_player', {
    p_id: id,
    p_payload: buildPayload(info, attrs),
    p_edit_token: token,
  })
  if (error) throw new Error(error.message)
  return rowToPlayer(data as Row)
}

export async function deletePlayer(id: string): Promise<void> {
  const db = requireSupabase()
  const token = getEditToken(id)
  if (!token) throw new Error('Este jogador foi criado em outro navegador — você não pode apagá-lo.')

  const { error } = await db.rpc('delete_player', { p_id: id, p_edit_token: token })
  if (error) throw new Error(error.message)
  forgetEditToken(id)
}

const LIST_COLUMNS = [
  'id',
  'created_at',
  'updated_at',
  'name',
  'club',
  'nation',
  'age',
  'height_cm',
  'weight_kg',
  'preferred_foot',
  'weak_foot',
  'skill_moves',
  'international_reputation',
  'is_goalkeeper',
  'potential',
  'playstyles',
  'playstyles_plus',
  'photo_bronze',
  'photo_silver',
  'photo_gold',
  'photo_icon',
  'best_position',
  'best_ovr',
  ...ATTRIBUTE_KEYS.map((k: AttributeKey) => toSnakeCase(k)),
].join(',')

export async function listPlayers(limit = 100): Promise<SavedPlayer[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('players')
    .select(LIST_COLUMNS)
    .order('best_ovr', { ascending: false })
    .limit(limit)
  if (error) throw new Error(error.message)
  return (data as unknown as Row[]).map(rowToPlayer)
}

export async function getPlayer(id: string): Promise<SavedPlayer | null> {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('players')
    .select(LIST_COLUMNS)
    .eq('id', id)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data ? rowToPlayer(data as unknown as Row) : null
}

// -------------------------------------------------------- import / export

export interface PlayerFile {
  formato: 'fc26-ovr'
  versao: 1
  jogador: PlayerInfo
  atributos: Attributes
}

export function toFile(info: PlayerInfo, attrs: Attributes): PlayerFile {
  return { formato: 'fc26-ovr', versao: 1, jogador: info, atributos: attrs }
}

/** Le um arquivo exportado, tolerando chaves faltando ou em snake_case. */
export function fromFile(raw: unknown): { info: PlayerInfo; attrs: Attributes } {
  if (!raw || typeof raw !== 'object') throw new Error('Arquivo inválido.')
  const obj = raw as Record<string, unknown>
  const rawAttrs = (obj.atributos ?? obj.attributes) as Record<string, unknown> | undefined
  if (!rawAttrs || typeof rawAttrs !== 'object') throw new Error('Arquivo sem atributos.')

  const attrs = createDefaultAttributes()
  for (const [key, value] of Object.entries(rawAttrs)) {
    const camel = toCamelCase(key) as AttributeKey
    if (ATTRIBUTE_KEYS.includes(camel) && typeof value === 'number') {
      attrs[camel] = Math.min(99, Math.max(1, Math.round(value)))
    }
  }

  const rawInfo = (obj.jogador ?? obj.player ?? {}) as Partial<PlayerInfo>
  return { info: { ...EMPTY_INFO, ...rawInfo }, attrs }
}
