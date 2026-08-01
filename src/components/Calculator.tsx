'use client'

import { useCallback, useMemo, useRef, useState } from 'react'
import {
  ATTRIBUTE_GROUPS,
  ATTRIBUTE_KEYS,
  ATTRIBUTE_META,
  createDefaultAttributes,
  type AttributeKey,
  type Attributes,
} from '@/lib/attributes'
import {
  bestPosition,
  calcAllPositions,
  explainPosition,
  positionWeights,
  type Position,
} from '@/lib/ovr'
import { clamp, ratingColor } from '@/lib/format'
import { pruneForRole } from '@/lib/playstyles'
import { TIER_THEMES, didTierUp, pointsToNextTier, tierForOvr, type Tier } from '@/lib/tiers'
import {
  EMPTY_INFO,
  createPlayer,
  fromFile,
  toFile,
  updatePlayer,
  type PlayerInfo,
  type SavedPlayer,
} from '@/lib/players'
import { isSupabaseConfigured } from '@/lib/supabase'
import { AttributeSlider, type ChangeSource } from './AttributeSlider'
import { PhotoPicker } from './PhotoPicker'
import { PlayStylesPanel } from './PlayStylesPanel'
import { PlayerCard, type TierPhotos } from './PlayerCard'
import { PositionBoard } from './PositionBoard'
import { TierUpOverlay } from './TierUpOverlay'

interface Props {
  initialPlayer?: SavedPlayer
}

type Tab = 'atributos' | 'playstyles' | 'fotos'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'atributos', label: 'Atributos', icon: '◉' },
  { id: 'playstyles', label: 'PlayStyles', icon: '✦' },
  { id: 'fotos', label: 'Fotos', icon: '▣' },
]

interface Evolution {
  from: Tier
  to: Tier
}

export function Calculator({ initialPlayer }: Props) {
  const [info, setInfo] = useState<PlayerInfo>(() =>
    initialPlayer ? stripPlayer(initialPlayer) : EMPTY_INFO,
  )
  const [attrs, setAttrs] = useState<Attributes>(
    () => initialPlayer?.attributes ?? createDefaultAttributes(60),
  )
  const [tab, setTab] = useState<Tab>('atributos')
  const [focus, setFocus] = useState<Position>(initialPlayer?.isGoalkeeper ? 'GK' : 'ST')
  const [savedId, setSavedId] = useState<string | null>(initialPlayer?.id ?? null)
  const [status, setStatus] = useState<{ kind: 'ok' | 'erro'; text: string } | null>(null)
  const [saving, setSaving] = useState(false)
  const [evolution, setEvolution] = useState<Evolution | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  const ovrOptions = useMemo(
    () => ({
      internationalReputation: info.internationalReputation,
      potential: info.potential,
    }),
    [info.internationalReputation, info.potential],
  )

  const results = useMemo(() => calcAllPositions(attrs, ovrOptions), [attrs, ovrOptions])

  const best = useMemo(
    () => bestPosition(attrs, { ...ovrOptions, isGoalkeeper: info.isGoalkeeper }),
    [attrs, ovrOptions, info.isGoalkeeper],
  )

  const tier = tierForOvr(best.ovr)
  const nextTier = pointsToNextTier(best.ovr)

  const focusWeights = useMemo(() => positionWeights(focus), [focus])
  const focusResult = results.find((r) => r.position === focus)!

  const photos: TierPhotos = {
    photoBronze: info.photoBronze,
    photoSilver: info.photoSilver,
    photoGold: info.photoGold,
    photoIcon: info.photoIcon,
  }

  /**
   * Aplica uma mudança nos atributos e, se ela veio da caixinha de somar e fez
   * a carta mudar de acabamento, dispara a animação de evolução.
   */
  const applyAttrs = useCallback(
    (next: Attributes, source: ChangeSource) => {
      const before = bestPosition(attrs, { ...ovrOptions, isGoalkeeper: info.isGoalkeeper }).ovr
      const after = bestPosition(next, { ...ovrOptions, isGoalkeeper: info.isGoalkeeper }).ovr
      setAttrs(next)
      if (source === 'passo' && didTierUp(before, after)) {
        setEvolution({ from: tierForOvr(before), to: tierForOvr(after) })
      }
    },
    [attrs, ovrOptions, info.isGoalkeeper],
  )

  const setAttr = useCallback(
    (key: AttributeKey, value: number, source: ChangeSource) => {
      applyAttrs({ ...attrs, [key]: value }, source)
    },
    [attrs, applyAttrs],
  )

  const patchInfo = useCallback(<K extends keyof PlayerInfo>(key: K, value: PlayerInfo[K]) => {
    setInfo((prev) => {
      const next = { ...prev, [key]: value }
      // trocar entre linha e goleiro descarta PlayStyles que não valem mais
      if (key === 'isGoalkeeper') {
        next.playstyles = pruneForRole(next.playstyles, next.isGoalkeeper)
        next.playstylesPlus = pruneForRole(next.playstylesPlus, next.isGoalkeeper)
      }
      return next
    })
  }, [])

  function fillAll(value: number) {
    setAttrs(createDefaultAttributes(clamp(value)))
    setStatus(null)
  }

  function nudgeAll(delta: number) {
    const next = { ...attrs }
    for (const key of Object.keys(next) as AttributeKey[]) next[key] = clamp(next[key] + delta)
    applyAttrs(next, 'passo')
  }

  /** Sobe apenas os atributos que a posição em foco realmente usa. */
  function boostFocus(delta: number) {
    const next = { ...attrs }
    for (const key of focusWeights.keys()) next[key] = clamp(next[key] + delta)
    applyAttrs(next, 'passo')
  }

  async function handleSave() {
    if (!info.name.trim()) {
      setStatus({ kind: 'erro', text: 'Dê um nome ao jogador antes de salvar.' })
      return
    }
    setSaving(true)
    setStatus(null)
    try {
      const player = savedId
        ? await updatePlayer(savedId, info, attrs)
        : await createPlayer(info, attrs)
      setSavedId(player.id)
      setStatus({
        kind: 'ok',
        text: savedId ? 'Alterações salvas.' : `${player.name} salvo com OVR ${player.bestOvr}.`,
      })
    } catch (err) {
      setStatus({ kind: 'erro', text: err instanceof Error ? err.message : 'Falha ao salvar.' })
    } finally {
      setSaving(false)
    }
  }

  function handleExport() {
    const blob = new Blob([JSON.stringify(toFile(info, attrs), null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${(info.name.trim() || 'jogador').replace(/[^\w-]+/g, '_')}.fc26.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function handleImport(file: File) {
    try {
      const parsed = fromFile(JSON.parse(await file.text()))
      setInfo(parsed.info)
      setAttrs(parsed.attrs)
      setSavedId(null)
      setStatus({ kind: 'ok', text: 'Jogador importado.' })
    } catch (err) {
      setStatus({
        kind: 'erro',
        text: err instanceof Error ? err.message : 'Não consegui ler o arquivo.',
      })
    }
  }

  const visibleGroups = ATTRIBUTE_GROUPS.filter((g) =>
    info.isGoalkeeper ? true : g.id !== 'goalkeeping',
  )

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* ---------------------------------------------------- coluna esquerda */}
        <div className="min-w-0 space-y-5">
          <IdentityPanel info={info} onChange={patchInfo} currentBonus={best.bonus} />

          <Tabs
            tab={tab}
            onChange={setTab}
            counts={{
              atributos: visibleGroups.reduce((n, g) => n + g.attributes.length, 0),
              playstyles: info.playstyles.length + info.playstylesPlus.length,
              fotos: [info.photoBronze, info.photoSilver, info.photoGold, info.photoIcon].filter(
                Boolean,
              ).length,
            }}
          />

          {tab === 'atributos' && (
            <div key="atributos" className="space-y-5 rise-in">
              <section className="panel">
                <header className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
                  <h2 className="text-sm font-bold">Atributos</h2>
                  <span className="text-[11px] text-fg-faint">
                    digite na caixinha ao lado do valor para somar pontos
                  </span>

                  <div className="ml-auto flex flex-wrap items-center gap-1.5">
                    <Chip onClick={() => nudgeAll(-1)} title="Tira 1 de todos os atributos">
                      −1
                    </Chip>
                    <Chip onClick={() => nudgeAll(1)} title="Soma 1 em todos os atributos">
                      +1
                    </Chip>
                    <Chip
                      onClick={() => boostFocus(1)}
                      title={`Soma 1 só nos atributos que contam para ${focusResult.meta.name}`}
                    >
                      +1 em {focusResult.meta.labelPt}
                    </Chip>
                    <Chip onClick={() => fillAll(50)}>Zerar</Chip>
                    <Chip onClick={() => fillAll(99)}>Tudo 99</Chip>
                  </div>
                </header>

                <div className="grid gap-x-8 gap-y-1 p-4 sm:grid-cols-2 xl:grid-cols-3">
                  {visibleGroups.map((group) => (
                    <div key={group.id} className="min-w-0 pb-3">
                      <div className="mb-1 flex items-baseline gap-2 border-b border-line/70 pb-1.5">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ background: group.accent }}
                        />
                        <h3 className="text-[12px] font-bold uppercase tracking-wider">
                          {group.label}
                        </h3>
                        <span className="ml-auto text-[10px] text-fg-faint">
                          {group.attributes.length}
                        </span>
                      </div>

                      {group.attributes.map((key) => (
                        <AttributeSlider
                          key={key}
                          meta={ATTRIBUTE_META[key]}
                          value={attrs[key]}
                          accent={group.accent}
                          onChange={(v, source) => setAttr(key, v, source)}
                          weightInFocus={focusWeights.get(key)}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </section>

              <FocusBreakdown attrs={attrs} focus={focus} />
            </div>
          )}

          {tab === 'playstyles' && (
            <PlayStylesPanel
              key="playstyles"
              selected={info.playstyles}
              selectedPlus={info.playstylesPlus}
              isGoalkeeper={info.isGoalkeeper}
              onChange={(sel, plus) =>
                setInfo((prev) => ({ ...prev, playstyles: sel, playstylesPlus: plus }))
              }
            />
          )}

          {tab === 'fotos' && (
            <div key="fotos" className="rise-in">
              <PhotoPicker
                photos={photos}
                activeTier={tier}
                onChange={(next) => setInfo((prev) => ({ ...prev, ...next }))}
              />
            </div>
          )}
        </div>

        {/* ----------------------------------------------------- coluna direita */}
        <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="flex justify-center">
            <PlayerCard
              name={info.name}
              club={info.club}
              nation={info.nation}
              attrs={attrs}
              best={best}
              isGoalkeeper={info.isGoalkeeper}
              photos={photos}
            />
          </div>

          <TierProgress ovr={best.ovr} next={nextTier} />

          <PositionBoard results={results} focus={focus} onFocus={setFocus} />

          <section className="panel space-y-2 p-4">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving || !isSupabaseConfigured}
                className="flex-1 rounded-lg bg-gold px-3 py-2 text-[13px] font-bold text-[#2a2003] transition-all hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {saving ? 'Salvando…' : savedId ? 'Salvar alterações' : 'Salvar jogador'}
              </button>
              {savedId && (
                <button
                  type="button"
                  onClick={() => {
                    setSavedId(null)
                    setStatus({ kind: 'ok', text: 'Agora salvar cria um jogador novo.' })
                  }}
                  className="rounded-lg border border-line px-3 py-2 text-[13px] text-fg-dim transition-all hover:bg-white/5 active:scale-[0.98]"
                  title="Desvincular deste registro e salvar como um jogador novo"
                >
                  Duplicar
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="flex-1 rounded-lg border border-line px-3 py-2 text-[12px] text-fg-dim transition-all hover:bg-white/5 active:scale-[0.98]"
              >
                Exportar
              </button>
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className="flex-1 rounded-lg border border-line px-3 py-2 text-[12px] text-fg-dim transition-all hover:bg-white/5 active:scale-[0.98]"
              >
                Importar
              </button>
              <input
                ref={fileInput}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const file = e.currentTarget.files?.[0]
                  if (file) void handleImport(file)
                  e.currentTarget.value = ''
                }}
              />
            </div>

            {!isSupabaseConfigured && (
              <p className="text-[11px] text-fg-faint">
                Supabase não configurado — a calculadora funciona, mas não salva.
              </p>
            )}

            {status && (
              <p
                role="status"
                className={`rise-in text-[12px] ${
                  status.kind === 'ok' ? 'text-pitch' : 'text-[#f87171]'
                }`}
              >
                {status.text}
              </p>
            )}

            {savedId && (
              <a
                href={`/jogador/${savedId}`}
                className="block text-[11px] text-fg-faint underline underline-offset-2 transition-colors hover:text-fg-dim"
              >
                Abrir página pública deste jogador
              </a>
            )}
          </section>
        </div>
      </div>

      {evolution && (
        <TierUpOverlay
          from={evolution.from}
          to={evolution.to}
          name={info.name}
          club={info.club}
          nation={info.nation}
          attrs={attrs}
          best={best}
          isGoalkeeper={info.isGoalkeeper}
          photos={photos}
          onDone={() => setEvolution(null)}
        />
      )}
    </div>
  )
}

// ------------------------------------------------------------------ auxiliares

function stripPlayer(p: SavedPlayer): PlayerInfo {
  return {
    name: p.name,
    club: p.club,
    nation: p.nation,
    age: p.age,
    heightCm: p.heightCm,
    weightKg: p.weightKg,
    preferredFoot: p.preferredFoot,
    weakFoot: p.weakFoot,
    skillMoves: p.skillMoves,
    internationalReputation: p.internationalReputation,
    isGoalkeeper: p.isGoalkeeper,
    potential: p.potential,
    playstyles: p.playstyles,
    playstylesPlus: p.playstylesPlus,
    photoBronze: p.photoBronze,
    photoSilver: p.photoSilver,
    photoGold: p.photoGold,
    photoIcon: p.photoIcon,
  }
}

function Tabs({
  tab,
  onChange,
  counts,
}: {
  tab: Tab
  onChange: (t: Tab) => void
  counts: Record<Tab, number>
}) {
  return (
    <div className="flex gap-1 rounded-xl border border-line bg-black/20 p-1">
      {TABS.map((t) => {
        const active = t.id === tab
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onChange(t.id)}
            aria-pressed={active}
            className={`relative flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-[13px] font-semibold transition-all duration-200 ${
              active
                ? 'bg-gradient-to-b from-white/[0.13] to-white/[0.06] text-fg shadow-[0_1px_0_#ffffff14_inset]'
                : 'text-fg-faint hover:bg-white/[0.04] hover:text-fg-dim'
            }`}
          >
            <span
              className="text-[11px] transition-transform duration-300"
              style={{
                color: active ? 'var(--gold)' : undefined,
                transform: active ? 'scale(1.25)' : 'scale(1)',
              }}
            >
              {t.icon}
            </span>
            {t.label}
            {counts[t.id] > 0 && (
              <span
                className={`tnum rounded-full px-1.5 text-[10px] font-bold transition-colors ${
                  active ? 'bg-gold/20 text-gold' : 'bg-white/5 text-fg-faint'
                }`}
              >
                {counts[t.id]}
              </span>
            )}
            {active && (
              <span className="absolute inset-x-3 -bottom-px h-px bg-gradient-to-r from-transparent via-gold to-transparent" />
            )}
          </button>
        )
      })}
    </div>
  )
}

function TierProgress({
  ovr,
  next,
}: {
  ovr: number
  next: { tier: Tier; missing: number } | null
}) {
  const theme = TIER_THEMES[tierForOvr(ovr)]

  if (!next) {
    return (
      <div className="panel flex items-center gap-2 px-3 py-2.5">
        <span className="h-2 w-2 rounded-full" style={{ background: theme.edge }} />
        <span className="text-[12px] font-semibold" style={{ color: theme.edge }}>
          Carta {theme.label}
        </span>
        <span className="ml-auto text-[11px] text-fg-faint">acabamento máximo</span>
      </div>
    )
  }

  const nextTheme = TIER_THEMES[next.tier]
  const span = nextTheme.min - theme.min
  const done = Math.max(0, Math.min(1, (ovr - theme.min) / span))

  return (
    <div className="panel px-3 py-2.5">
      <div className="flex items-baseline gap-2">
        <span className="h-2 w-2 rounded-full" style={{ background: theme.edge }} />
        <span className="text-[12px] font-semibold" style={{ color: theme.edge }}>
          {theme.label}
        </span>
        <span className="ml-auto text-[11px] text-fg-faint">
          faltam <strong className="tnum text-fg-dim">{next.missing}</strong> para{' '}
          <span style={{ color: nextTheme.edge }}>{nextTheme.label}</span>
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className="tier-progress h-full rounded-full transition-all duration-500"
          style={{
            width: `${done * 100}%`,
            backgroundColor: theme.edge,
          }}
        />
      </div>
    </div>
  )
}

function Chip({
  children,
  onClick,
  title,
}: {
  children: React.ReactNode
  onClick: () => void
  title?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className="rounded-md border border-line px-2 py-1 text-[11px] text-fg-dim transition-all hover:bg-white/5 hover:text-fg active:scale-95"
    >
      {children}
    </button>
  )
}

function Field({
  label,
  children,
  hint,
}: {
  label: string
  children: React.ReactNode
  hint?: string
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-fg-faint">
        {label}
      </span>
      {children}
      {hint && <span className="mt-0.5 block text-[10px] text-fg-faint">{hint}</span>}
    </label>
  )
}

const inputClass =
  'w-full rounded-lg border border-line bg-black/25 px-2.5 py-1.5 text-[13px] outline-none transition-colors focus:border-gold/60'

function IdentityPanel({
  info,
  onChange,
  currentBonus,
}: {
  info: PlayerInfo
  onChange: <K extends keyof PlayerInfo>(key: K, value: PlayerInfo[K]) => void
  currentBonus: number
}) {
  return (
    <section className="panel p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <Field label="Nome">
            <input
              className={inputClass}
              value={info.name}
              maxLength={60}
              placeholder="Ex.: Vinícius Júnior"
              onChange={(e) => onChange('name', e.currentTarget.value)}
            />
          </Field>
        </div>

        <Field label="Clube">
          <input
            className={inputClass}
            value={info.club}
            maxLength={60}
            onChange={(e) => onChange('club', e.currentTarget.value)}
          />
        </Field>

        <Field label="Seleção">
          <input
            className={inputClass}
            value={info.nation}
            maxLength={60}
            onChange={(e) => onChange('nation', e.currentTarget.value)}
          />
        </Field>

        <Field label="Idade">
          <input
            type="number"
            min={15}
            max={50}
            className={inputClass}
            value={info.age ?? ''}
            onChange={(e) =>
              onChange('age', e.currentTarget.value === '' ? null : e.currentTarget.valueAsNumber)
            }
          />
        </Field>

        <Field label="Altura (cm)">
          <input
            type="number"
            min={140}
            max={220}
            className={inputClass}
            value={info.heightCm ?? ''}
            onChange={(e) =>
              onChange(
                'heightCm',
                e.currentTarget.value === '' ? null : e.currentTarget.valueAsNumber,
              )
            }
          />
        </Field>

        <Field label="Peso (kg)">
          <input
            type="number"
            min={40}
            max={130}
            className={inputClass}
            value={info.weightKg ?? ''}
            onChange={(e) =>
              onChange(
                'weightKg',
                e.currentTarget.value === '' ? null : e.currentTarget.valueAsNumber,
              )
            }
          />
        </Field>

        <Field label="Potencial" hint="Opcional — funciona como teto do OVR">
          <input
            type="number"
            min={1}
            max={99}
            placeholder="sem teto"
            className={inputClass}
            value={info.potential ?? ''}
            onChange={(e) =>
              onChange(
                'potential',
                e.currentTarget.value === '' ? null : e.currentTarget.valueAsNumber,
              )
            }
          />
        </Field>

        <Field label="Pé bom">
          <select
            className={inputClass}
            value={info.preferredFoot}
            onChange={(e) => onChange('preferredFoot', e.currentTarget.value as 'Direito')}
          >
            <option>Direito</option>
            <option>Esquerdo</option>
          </select>
        </Field>

        <Field label="Perna ruim">
          <StarPicker
            value={info.weakFoot}
            onChange={(v) => onChange('weakFoot', v)}
            label="Perna ruim"
          />
        </Field>

        <Field label="Dribles">
          <StarPicker
            value={info.skillMoves}
            onChange={(v) => onChange('skillMoves', v)}
            label="Movimentos de drible"
          />
        </Field>

        <Field
          label="Reputação int."
          hint={
            currentBonus > 0
              ? `Somando +${currentBonus} ao OVR deste jogador`
              : 'Sem bônus — depende das estrelas e do rating'
          }
        >
          <StarPicker
            value={info.internationalReputation}
            onChange={(v) => onChange('internationalReputation', v)}
            label="Reputação internacional"
          />
        </Field>

        <Field label="Tipo">
          <div className="flex rounded-lg border border-line p-0.5">
            {[
              { label: 'Linha', gk: false },
              { label: 'Goleiro', gk: true },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => onChange('isGoalkeeper', opt.gk)}
                aria-pressed={info.isGoalkeeper === opt.gk}
                className={`flex-1 rounded-[6px] px-2 py-1 text-[12px] font-semibold transition-all ${
                  info.isGoalkeeper === opt.gk
                    ? 'bg-white/10 text-fg'
                    : 'text-fg-faint hover:text-fg-dim'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </Field>
      </div>
    </section>
  )
}

function StarPicker({
  value,
  onChange,
  label,
}: {
  value: number
  onChange: (v: number) => void
  label: string
}) {
  return (
    <div className="flex gap-0.5" role="group" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-label={`${n} de 5`}
          aria-pressed={value === n}
          className={`h-[30px] flex-1 rounded-md border text-[13px] transition-all active:scale-90 ${
            n <= value
              ? 'border-gold/40 bg-gold/10 text-gold'
              : 'border-line text-fg-faint hover:bg-white/5'
          }`}
        >
          ★
        </button>
      ))}
    </div>
  )
}

function FocusBreakdown({ attrs, focus }: { attrs: Attributes; focus: Position }) {
  const rows = useMemo(() => explainPosition(attrs, focus), [attrs, focus])
  const totalHeadroom = rows.reduce((n, r) => n + r.headroom, 0)

  return (
    <section className="panel">
      <header className="flex flex-wrap items-baseline gap-2 border-b border-line px-4 py-3">
        <h2 className="text-sm font-bold">Como o OVR de {focus} é montado</h2>
        <span className="text-[11px] text-fg-faint">
          {rows.length} atributos contam · os outros {ATTRIBUTE_KEYS.length - rows.length} valem
          zero aqui
        </span>
        <span className="ml-auto text-[11px] text-fg-faint">
          teto nesta posição: +{totalHeadroom.toFixed(1)}
        </span>
      </header>

      <div className="divide-y divide-line/50">
        {rows.map((r) => (
          <div key={r.key} className="flex items-center gap-3 px-4 py-1.5">
            <span className="tnum w-11 shrink-0 text-[11px] font-semibold text-fg-faint">
              {(r.weight * 100).toFixed(1)}%
            </span>
            <span className="min-w-0 flex-1 truncate text-[13px] text-fg-dim">
              {ATTRIBUTE_META[r.key].label}
            </span>

            <div className="hidden h-1.5 w-28 shrink-0 overflow-hidden rounded-full bg-white/5 sm:block">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${r.value}%`, background: ratingColor(r.value) }}
              />
            </div>

            <span
              className="tnum w-8 shrink-0 text-right text-[13px] font-bold"
              style={{ color: ratingColor(r.value) }}
            >
              {r.value}
            </span>
            <span
              className="tnum w-14 shrink-0 text-right text-[11px] text-fg-faint"
              title="Pontos que este atributo entrega hoje ao OVR desta posição"
            >
              {r.points.toFixed(1)} pt
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
