'use client'

import { useState } from 'react'
import { POSITION_META, type Position, type PositionResult } from '@/lib/ovr'
import { ratingBg, ratingColor } from '@/lib/format'

interface Props {
  results: PositionResult[]
  focus: Position
  onFocus: (position: Position) => void
}

type View = 'lista' | 'campo'

export function PositionBoard({ results, focus, onFocus }: Props) {
  const [view, setView] = useState<View>('lista')
  const byId = new Map(results.map((r) => [r.position, r]))
  const best = results[0]

  return (
    <section className="panel overflow-hidden">
      <header className="flex items-center gap-3 border-b border-line px-4 py-3">
        <h2 className="text-sm font-bold">Overall por posição</h2>
        <span className="text-[11px] text-fg-faint">15 posições</span>

        <div className="ml-auto flex rounded-lg border border-line p-0.5">
          {(['lista', 'campo'] as View[]).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              aria-pressed={view === v}
              className={`rounded-[6px] px-2.5 py-1 text-[11px] font-semibold capitalize transition ${
                view === v ? 'bg-white/10 text-fg' : 'text-fg-faint hover:text-fg-dim'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </header>

      {view === 'lista' ? (
        <ol className="divide-y divide-line/60">
          {results.map((r, i) => {
            const isFocus = r.position === focus
            const delta = r.ovr - best.ovr
            return (
              <li key={r.position}>
                <button
                  type="button"
                  onClick={() => onFocus(r.position)}
                  aria-pressed={isFocus}
                  className={`flex w-full items-center gap-3 px-4 py-2 text-left transition ${
                    isFocus ? 'bg-gold/[0.07]' : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <span className="tnum w-4 shrink-0 text-[11px] text-fg-faint">{i + 1}</span>

                  <span
                    className={`w-11 shrink-0 rounded-md border px-1 py-0.5 text-center text-[11px] font-bold ${
                      isFocus ? 'border-gold/50 text-gold' : 'border-line text-fg-dim'
                    }`}
                  >
                    {r.meta.labelPt}
                  </span>

                  <span className="min-w-0 flex-1 truncate text-[13px] text-fg-dim">
                    {r.meta.name}
                  </span>

                  {i > 0 && (
                    <span className="tnum shrink-0 text-[11px] text-fg-faint">{delta}</span>
                  )}

                  <span
                    className="tnum w-10 shrink-0 rounded-md px-1.5 py-1 text-center text-[15px] font-black"
                    style={{ color: ratingColor(r.ovr), background: ratingBg(r.ovr) }}
                  >
                    {r.ovr}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      ) : (
        <Pitch byId={byId} focus={focus} onFocus={onFocus} />
      )}
    </section>
  )
}

function Pitch({
  byId,
  focus,
  onFocus,
}: {
  byId: Map<Position, PositionResult>
  focus: Position
  onFocus: (p: Position) => void
}) {
  return (
    <div className="p-4">
      <div className="relative mx-auto aspect-[3/4] w-full max-w-[380px] overflow-hidden rounded-xl border border-[#1f3a2c] bg-[linear-gradient(180deg,#0d2019,#0a1712)]">
        {/* marcacoes do campo */}
        <div className="pointer-events-none absolute inset-3 rounded-md border border-[#2e5c46]" />
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[19%] w-[19%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#2e5c46]" />
        <div className="pointer-events-none absolute left-3 right-3 top-1/2 h-px -translate-y-1/2 bg-[#2e5c46]" />
        <div className="pointer-events-none absolute left-1/2 top-3 h-[16%] w-[46%] -translate-x-1/2 border border-t-0 border-[#2e5c46]" />
        <div className="pointer-events-none absolute bottom-3 left-1/2 h-[16%] w-[46%] -translate-x-1/2 border border-b-0 border-[#2e5c46]" />

        {[...byId.values()].map((r) => {
          const meta = POSITION_META[r.position]
          const isFocus = r.position === focus
          return (
            <button
              key={r.position}
              type="button"
              onClick={() => onFocus(r.position)}
              aria-pressed={isFocus}
              title={`${meta.name}: ${r.ovr}`}
              className={`absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 text-center transition ${
                isFocus
                  ? 'z-10 scale-110 border-gold bg-[#12202c] shadow-[0_0_0_4px_#f5d67b22]'
                  : 'border-[#2e5c46] bg-[#0f1c25] hover:border-[#4c8f6d]'
              }`}
              style={{ left: `${meta.x}%`, top: `${meta.y}%` }}
            >
              <span
                className="tnum text-[15px] font-black leading-none"
                style={{ color: ratingColor(r.ovr) }}
              >
                {r.ovr}
              </span>
              <span className="text-[8px] font-bold leading-tight text-fg-faint">
                {meta.labelPt}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
