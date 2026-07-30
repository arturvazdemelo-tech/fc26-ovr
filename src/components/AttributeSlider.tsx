'use client'

import { useId } from 'react'
import type { AttributeMeta } from '@/lib/attributes'
import { ratingColor } from '@/lib/format'

interface Props {
  meta: AttributeMeta
  value: number
  accent: string
  onChange: (value: number) => void
  /** peso deste atributo na posição em foco (0..1). undefined = posição não usa. */
  weightInFocus?: number
}

export function AttributeSlider({ meta, value, accent, onChange, weightInFocus }: Props) {
  const id = useId()
  const pct = ((value - 1) / 98) * 100

  function commit(raw: number) {
    if (Number.isNaN(raw)) return
    onChange(Math.min(99, Math.max(1, Math.round(raw))))
  }

  return (
    <div className="group grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 py-1.5">
      <div className="flex min-w-0 items-center gap-2">
        <label
          htmlFor={id}
          className="truncate text-[13px] text-fg-dim transition group-hover:text-fg"
          title={`${meta.label} (${meta.labelEn}) — ${meta.help}`}
        >
          {meta.label}
        </label>

        {weightInFocus !== undefined && weightInFocus > 0 && (
          <span
            className="tnum shrink-0 rounded-full border border-line bg-white/[0.04] px-1.5 py-px text-[10px] font-semibold text-fg-faint"
            title={`Este atributo vale ${(weightInFocus * 100).toFixed(0)}% do overall nesta posição`}
          >
            {(weightInFocus * 100).toFixed(0)}%
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <input
          type="number"
          min={1}
          max={99}
          value={value}
          onChange={(e) => commit(e.currentTarget.valueAsNumber)}
          aria-label={`${meta.label}, valor numérico`}
          className="tnum w-12 rounded-md border border-line bg-black/30 px-1.5 py-1 text-center text-[13px] font-bold outline-none transition focus:border-gold/60"
          style={{ color: ratingColor(value) }}
        />
      </div>

      <input
        id={id}
        type="range"
        min={1}
        max={99}
        value={value}
        onChange={(e) => commit(e.currentTarget.valueAsNumber)}
        aria-label={meta.label}
        className="col-span-2 w-full"
        style={
          {
            '--track-accent': accent,
            '--track-fill': `${pct}%`,
          } as React.CSSProperties
        }
      />
    </div>
  )
}
