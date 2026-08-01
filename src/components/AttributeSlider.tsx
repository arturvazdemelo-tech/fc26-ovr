'use client'

import { useEffect, useId, useRef, useState } from 'react'
import type { AttributeMeta } from '@/lib/attributes'
import { ratingColor } from '@/lib/format'

/**
 * De onde veio a alteração. Só o `passo` (a caixinha de somar) dispara a
 * animação de evolução da carta — arrastar a barrinha, não.
 */
export type ChangeSource = 'barra' | 'passo'

interface Props {
  meta: AttributeMeta
  value: number
  accent: string
  onChange: (value: number, source: ChangeSource) => void
  /** peso deste atributo na posição em foco (0..1). undefined = posição não usa. */
  weightInFocus?: number
}

export function AttributeSlider({ meta, value, accent, onChange, weightInFocus }: Props) {
  const id = useId()
  const [step, setStep] = useState('')
  const [bump, setBump] = useState(0)
  const previous = useRef(value)

  const pct = ((value - 1) / 98) * 100

  // pulsa o número sempre que ele muda, venha de onde vier
  useEffect(() => {
    if (previous.current !== value) {
      previous.current = value
      setBump((n) => n + 1)
    }
  }, [value])

  function commit(raw: number, source: ChangeSource) {
    if (Number.isNaN(raw)) return
    onChange(Math.min(99, Math.max(1, Math.round(raw))), source)
  }

  function applyStep() {
    const delta = Number(step.replace(',', '.'))
    if (!step.trim() || Number.isNaN(delta) || delta === 0) {
      setStep('')
      return
    }
    commit(value + delta, 'passo')
    setStep('')
  }

  return (
    <div className="group grid grid-cols-[1fr_auto] items-center gap-x-2.5 gap-y-1 py-1.5">
      <div className="flex min-w-0 items-center gap-2">
        <label
          htmlFor={id}
          className="truncate text-[13px] text-fg-dim transition-colors group-hover:text-fg"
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

      <div className="flex items-center gap-1.5">
        <input
          type="number"
          min={1}
          max={99}
          value={value}
          onChange={(e) => commit(e.currentTarget.valueAsNumber, 'barra')}
          aria-label={`${meta.label}, valor numérico`}
          key={`v-${bump}`}
          className="tnum value-bump w-11 rounded-md border border-line bg-black/30 px-1 py-1 text-center text-[13px] font-bold outline-none transition-colors focus:border-gold/60"
          style={{ color: ratingColor(value) }}
        />

        {/* caixinha de somar: digite quanto quer subir e aperte Enter */}
        <input
          type="text"
          inputMode="numeric"
          value={step}
          placeholder="+"
          onChange={(e) => setStep(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              applyStep()
            }
            if (e.key === 'Escape') setStep('')
          }}
          onBlur={applyStep}
          aria-label={`Somar pontos em ${meta.label}. Digite o quanto e aperte Enter.`}
          title={`Quanto somar em ${meta.label}. Aceita negativo. Enter aplica.`}
          className={`tnum w-9 rounded-md border bg-black/20 px-1 py-1 text-center text-[12px] font-semibold outline-none transition-all placeholder:text-fg-faint/60 ${
            step.trim()
              ? 'border-pitch/60 text-pitch'
              : 'border-line/60 text-fg-dim focus:border-gold/60'
          }`}
        />
      </div>

      <input
        id={id}
        type="range"
        min={1}
        max={99}
        value={value}
        onChange={(e) => commit(e.currentTarget.valueAsNumber, 'barra')}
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
