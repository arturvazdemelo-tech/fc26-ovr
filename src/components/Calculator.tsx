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
import { AttributeSlider } from './AttributeSlider'
import { PlayerCard } from './PlayerCard'
import { PositionBoard } from './PositionBoard'

interface Props {
  initialPlayer?: SavedPlayer
}

export function Calculator({ initialPlayer }: Props) {
  const [info, setInfo] = useState<PlayerInfo>(() =>
    initialPlayer ? stripPlayer(initialPlayer) : EMPTY_INFO,
  )
  const [attrs, setAttrs] = useState<Attributes>(
    () => initialPlayer?.attributes ?? createDefaultAttributes(60),
  )
  const [focus, setFocus] = useState<Position>(initialPlayer?.isGoalkeeper ? 'GK' : 'ST')
  const [savedId, setSavedId] = useState<string | null>(initialPlayer?.id ?? null)
  const [status, setStatus] = useState<{ kind: 'ok' | 'erro'; text: string } | null>(null)
  const [saving, setSaving] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  const results = useMemo(
    () =>
      calcAllPositions(attrs, {
        internationalReputation: info.internationalReputation,
        potential: info.potential,
      }),
    [attrs, info.internationalReputation, info.potential],
  )

  const best = useMemo(
    () =>
      bestPosition(attrs, {
        internationalReputation: info.internationalReputation,
        potential: info.potential,
        isGoalkeeper: info.isGoalkeeper,
      }),
    [attrs, info.internationalReputation, info.potential, info.isGoalkeeper],
  )

  const focusWeights = useMemo(() => positionWeights(focus), [focus])
  const focusResult = results.find((r) => r.position === focus)!

  const setAttr = useCallback((key: AttributeKey, value: number) => {
    setAttrs((prev) => ({ ...prev, [key]: value }))
  }, [])

  const patchInfo = useCallback(<K extends keyof PlayerInfo>(key: K, value: PlayerInfo[K]) => {
    setInfo((prev) => ({ ...prev, [key]: value }))
  }, [])

  function fillAll(value: number) {
    setAttrs(createDefaultAttributes(clamp(value)))
    setStatus(null)
  }

  function nudgeAll(delta: number) {
    setAttrs((prev) => {
      const next = { ...prev }
      for (const key of Object.keys(next) as AttributeKey[]) next[key] = clamp(next[key] + delta)
      return next
    })
  }

  /** Sobe apenas os atributos que a posição em foco realmente usa. */
  function boostFocus(delta: number) {
    setAttrs((prev) => {
      const next = { ...prev }
      for (const key of focusWeights.keys()) next[key] = clamp(next[key] + delta)
      return next
    })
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
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* ---------------------------------------------------- coluna esquerda */}
        <div className="min-w-0 space-y-5">
          <IdentityPanel info={info} onChange={patchInfo} currentBonus={best.bonus} />

          <section className="panel">
            <header className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
              <h2 className="text-sm font-bold">Atributos</h2>
              <span className="text-[11px] text-fg-faint">
                {visibleGroups.reduce((n, g) => n + g.attributes.length, 0)} campos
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
                <Chip onClick={() => fillAll(50)}>Zerar (50)</Chip>
                <Chip onClick={() => fillAll(99)}>Tudo 99</Chip>
              </div>
            </header>

            <div className="grid gap-x-8 gap-y-1 p-4 sm:grid-cols-2 xl:grid-cols-3">
              {visibleGroups.map((group) => (
                <div key={group.id} className="min-w-0 break-inside-avoid pb-3">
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
                      onChange={(v) => setAttr(key, v)}
                      weightInFocus={focusWeights.get(key)}
                    />
                  ))}
                </div>
              ))}
            </div>
          </section>

          <FocusBreakdown attrs={attrs} focus={focus} />
        </div>

        {/* ----------------------------------------------------- coluna direita */}
        <div className="space-y-5 lg:sticky lg:top-20 lg:self-start">
          <PlayerCard
            name={info.name}
            club={info.club}
            nation={info.nation}
            attrs={attrs}
            best={best}
            isGoalkeeper={info.isGoalkeeper}
          />

          <PositionBoard results={results} focus={focus} onFocus={setFocus} />

          <section className="panel space-y-2 p-4">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving || !isSupabaseConfigured}
                className="flex-1 rounded-lg bg-gold px-3 py-2 text-[13px] font-bold text-[#2a2003] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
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
                  className="rounded-lg border border-line px-3 py-2 text-[13px] text-fg-dim transition hover:bg-white/5"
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
                className="flex-1 rounded-lg border border-line px-3 py-2 text-[12px] text-fg-dim transition hover:bg-white/5"
              >
                Exportar JSON
              </button>
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className="flex-1 rounded-lg border border-line px-3 py-2 text-[12px] text-fg-dim transition hover:bg-white/5"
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
                className={`text-[12px] ${status.kind === 'ok' ? 'text-pitch' : 'text-[#f87171]'}`}
              >
                {status.text}
              </p>
            )}

            {savedId && (
              <a
                href={`/jogador/${savedId}`}
                className="block text-[11px] text-fg-faint underline underline-offset-2 hover:text-fg-dim"
              >
                Abrir página pública deste jogador
              </a>
            )}
          </section>
        </div>
      </div>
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
  }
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
      className="rounded-md border border-line px-2 py-1 text-[11px] text-fg-dim transition hover:bg-white/5 hover:text-fg"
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
  'w-full rounded-lg border border-line bg-black/25 px-2.5 py-1.5 text-[13px] outline-none transition focus:border-gold/60'

function IdentityPanel({
  info,
  onChange,
  currentBonus,
}: {
  info: PlayerInfo
  onChange: <K extends keyof PlayerInfo>(key: K, value: PlayerInfo[K]) => void
  /** bônus de reputação que o jogador está recebendo agora, para a dica não mentir */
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
                className={`flex-1 rounded-[6px] px-2 py-1 text-[12px] font-semibold transition ${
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
          className={`h-[30px] flex-1 rounded-md border text-[13px] transition ${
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
  const meta = ATTRIBUTE_META
  const totalHeadroom = rows.reduce((n, r) => n + r.headroom, 0)

  return (
    <section className="panel">
      <header className="flex flex-wrap items-baseline gap-2 border-b border-line px-4 py-3">
        <h2 className="text-sm font-bold">
          Como o OVR de {focus} é montado
        </h2>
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
              {meta[r.key].label}
            </span>

            <div className="hidden h-1.5 w-28 shrink-0 overflow-hidden rounded-full bg-white/5 sm:block">
              <div
                className="h-full rounded-full"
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
