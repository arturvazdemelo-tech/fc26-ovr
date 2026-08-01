'use client'

import { useMemo, useState } from 'react'
import {
  PLAYSTYLE_CATEGORIES,
  PLAYSTYLE_LIMIT,
  PLAYSTYLE_PLUS_LIMIT,
  availablePlayStyles,
  type PlayStyle,
} from '@/lib/playstyles'

interface Props {
  selected: string[]
  selectedPlus: string[]
  isGoalkeeper: boolean
  onChange: (selected: string[], selectedPlus: string[]) => void
}

type State = 'off' | 'normal' | 'plus'

export function PlayStylesPanel({ selected, selectedPlus, isGoalkeeper, onChange }: Props) {
  const [filter, setFilter] = useState('')
  const all = useMemo(() => availablePlayStyles(isGoalkeeper), [isGoalkeeper])

  const normalSet = new Set(selected)
  const plusSet = new Set(selectedPlus)

  function stateOf(id: string): State {
    if (plusSet.has(id)) return 'plus'
    if (normalSet.has(id)) return 'normal'
    return 'off'
  }

  const normalFull = selected.length >= PLAYSTYLE_LIMIT
  const plusFull = selectedPlus.length >= PLAYSTYLE_PLUS_LIMIT

  /** Clique no corpo do card: liga e desliga o PlayStyle normal. */
  function toggle(id: string) {
    const state = stateOf(id)
    if (state === 'plus') {
      // desligar de vez a partir do "+"
      onChange(selected, selectedPlus.filter((x) => x !== id))
      return
    }
    if (state === 'normal') {
      onChange(selected.filter((x) => x !== id), selectedPlus)
      return
    }
    if (normalFull) return
    onChange([...selected, id], selectedPlus)
  }

  /** Botão "+": promove um normal a PlayStyle+ e vice-versa. */
  function togglePlus(id: string) {
    const state = stateOf(id)
    if (state === 'plus') {
      // rebaixa para normal, se ainda couber
      if (normalFull) {
        onChange(selected, selectedPlus.filter((x) => x !== id))
        return
      }
      onChange([...selected, id], selectedPlus.filter((x) => x !== id))
      return
    }
    if (plusFull) return
    // promover tira da lista de normais
    onChange(selected.filter((x) => x !== id), [...selectedPlus, id])
  }

  const query = filter.trim().toLowerCase()
  const visible = query
    ? all.filter(
        (p) =>
          p.pt.toLowerCase().includes(query) ||
          p.en.toLowerCase().includes(query) ||
          p.effect.toLowerCase().includes(query),
      )
    : all

  return (
    <section className="panel rise-in">
      <header className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
        <h2 className="text-sm font-bold">PlayStyles</h2>

        <div className="flex items-center gap-1.5">
          <Counter
            label="normais"
            current={selected.length}
            max={PLAYSTYLE_LIMIT}
            tone="normal"
          />
          <Counter
            label="mais"
            current={selectedPlus.length}
            max={PLAYSTYLE_PLUS_LIMIT}
            tone="plus"
          />
        </div>

        <input
          value={filter}
          onChange={(e) => setFilter(e.currentTarget.value)}
          placeholder="Buscar…"
          className="ml-auto w-36 rounded-lg border border-line bg-black/25 px-2.5 py-1 text-[12px] outline-none transition-colors focus:border-gold/60"
        />
      </header>

      <div className="space-y-4 p-4">
        {PLAYSTYLE_CATEGORIES.map((cat) => {
          const items = visible.filter((p) => p.category === cat.id)
          if (!items.length) return null
          return (
            <div key={cat.id}>
              <div className="mb-2 flex items-baseline gap-2 border-b border-line/70 pb-1.5">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ background: cat.accent }}
                />
                <h3 className="text-[12px] font-bold uppercase tracking-wider">{cat.label}</h3>
                <span className="ml-auto text-[10px] text-fg-faint">{items.length}</span>
              </div>

              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((p) => (
                  <PlayStyleCard
                    key={p.id}
                    style={p}
                    accent={cat.accent}
                    state={stateOf(p.id)}
                    canAddNormal={!normalFull}
                    canAddPlus={!plusFull}
                    onToggle={() => toggle(p.id)}
                    onTogglePlus={() => togglePlus(p.id)}
                  />
                ))}
              </div>
            </div>
          )
        })}

        {visible.length === 0 && (
          <p className="py-6 text-center text-[13px] text-fg-faint">
            Nenhum PlayStyle com esse nome.
          </p>
        )}
      </div>
    </section>
  )
}

function Counter({
  label,
  current,
  max,
  tone,
}: {
  label: string
  current: number
  max: number
  tone: 'normal' | 'plus'
}) {
  const full = current >= max
  return (
    <span
      className={`tnum rounded-full border px-2 py-0.5 text-[11px] font-semibold transition-colors ${
        full
          ? tone === 'plus'
            ? 'border-gold/60 bg-gold/15 text-gold'
            : 'border-pitch/60 bg-pitch/15 text-pitch'
          : 'border-line text-fg-faint'
      }`}
    >
      {current}/{max} {label}
    </span>
  )
}

function PlayStyleCard({
  style,
  accent,
  state,
  canAddNormal,
  canAddPlus,
  onToggle,
  onTogglePlus,
}: {
  style: PlayStyle
  accent: string
  state: State
  canAddNormal: boolean
  canAddPlus: boolean
  onToggle: () => void
  onTogglePlus: () => void
}) {
  const isOn = state !== 'off'
  const isPlus = state === 'plus'
  const blocked = state === 'off' && !canAddNormal

  return (
    <div
      className={`relative overflow-hidden rounded-xl border p-2.5 transition-all duration-200 ${
        isPlus
          ? 'border-gold/70 bg-gold/[0.09] shadow-[0_0_0_1px_#f5d67b30]'
          : isOn
            ? 'border-pitch/50 bg-pitch/[0.07]'
            : blocked
              ? 'border-line/50 opacity-45'
              : 'border-line hover:border-line/90 hover:bg-white/[0.03]'
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        disabled={blocked}
        aria-pressed={isOn}
        className="w-full text-left disabled:cursor-not-allowed"
        title={blocked ? 'Você já escolheu o máximo de PlayStyles normais' : style.effect}
      >
        <div className="flex items-center gap-2">
          <span
            className="h-1.5 w-1.5 shrink-0 rounded-full transition-transform"
            style={{
              background: isOn ? accent : '#3a4759',
              transform: isOn ? 'scale(1.5)' : 'scale(1)',
            }}
          />
          <span className="truncate text-[13px] font-semibold">{style.pt}</span>
          {isPlus && (
            <span className="pop-in ml-auto shrink-0 rounded bg-gold px-1.5 text-[10px] font-black text-[#2a2003]">
              +
            </span>
          )}
        </div>
        <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-fg-faint">{style.effect}</p>
        <p className="mt-0.5 text-[10px] text-fg-faint/60">{style.en}</p>
      </button>

      {isOn && (
        <button
          type="button"
          onClick={onTogglePlus}
          disabled={!isPlus && !canAddPlus}
          className={`absolute right-1.5 top-1.5 rounded-md border px-1.5 py-0.5 text-[10px] font-bold transition-all ${
            isPlus
              ? 'border-gold bg-gold text-[#2a2003]'
              : canAddPlus
                ? 'border-line text-fg-faint hover:border-gold/60 hover:text-gold'
                : 'cursor-not-allowed border-line/50 text-fg-faint/40'
          }`}
          title={
            isPlus
              ? 'Rebaixar para PlayStyle normal'
              : canAddPlus
                ? 'Promover a PlayStyle+'
                : 'Você já tem 2 PlayStyles+'
          }
          aria-label={isPlus ? `Rebaixar ${style.pt}` : `Promover ${style.pt} a PlayStyle+`}
        >
          {isPlus ? '+' : '↑+'}
        </button>
      )}
    </div>
  )
}
