'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Attributes } from '@/lib/attributes'
import type { PositionResult } from '@/lib/ovr'
import { TIER_THEMES, type Tier } from '@/lib/tiers'
import { PlayerCard, type TierPhotos } from './PlayerCard'

/**
 * Sequencia de evolucao da carta.
 *
 * chegando  -> o fundo escurece e a carta vem para o centro
 * tremendo  -> a carta treme e vai ficando branca
 * estouro   -> clarao e faiscas
 * revelado  -> a carta nova aparece
 */
type Phase = 'chegando' | 'tremendo' | 'estouro' | 'revelado'

const DURATION: Record<Phase, number> = {
  chegando: 620,
  tremendo: 1500,
  estouro: 520,
  revelado: 2600,
}

/**
 * Ruido determinístico. Faz o papel do `Math.random`, mas é função pura --
 * o React Compiler recusa aleatoriedade durante o render, e faíscas sempre
 * iguais ninguém percebe.
 */
function noise(seed: number): number {
  const x = Math.sin(seed * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

const SPARK_COUNT = 34

const SPARKS = Array.from({ length: SPARK_COUNT }, (_, i) => {
  const spread = noise(i + 1) * 14 - 7
  const angle = ((360 / SPARK_COUNT) * i + spread) * (Math.PI / 180)
  const distance = 120 + noise(i + 90) * 190
  return {
    id: i,
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
    size: 3 + noise(i + 200) * 5,
    delay: noise(i + 300) * 90,
    duration: 520 + noise(i + 400) * 320,
  }
})

interface Props {
  from: Tier
  to: Tier
  name: string
  club?: string
  nation?: string
  attrs: Attributes
  best: PositionResult
  isGoalkeeper: boolean
  photos?: Partial<TierPhotos>
  onDone: () => void
}

export function TierUpOverlay(props: Props) {
  const [phase, setPhase] = useState<Phase>('chegando')
  const onDoneRef = useRef(props.onDone)

  // manter o callback fresco sem prender os timers a ele
  useEffect(() => {
    onDoneRef.current = props.onDone
  })

  useEffect(() => {
    const order: Phase[] = ['chegando', 'tremendo', 'estouro', 'revelado']
    const timers: ReturnType<typeof setTimeout>[] = []
    let elapsed = 0

    for (let i = 1; i < order.length; i++) {
      elapsed += DURATION[order[i - 1]]
      const next = order[i]
      timers.push(setTimeout(() => setPhase(next), elapsed))
    }
    timers.push(setTimeout(() => onDoneRef.current(), elapsed + DURATION.revelado))

    return () => timers.forEach(clearTimeout)
  }, [])

  // Escape fecha na hora, para quem nao quer assistir de novo
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onDoneRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const sparks = useMemo(() => SPARKS, [])

  // só entra em cena por ação do usuário, então nunca renderiza no servidor
  if (typeof document === 'undefined') return null

  const revealed = phase === 'estouro' || phase === 'revelado'
  const newTheme = TIER_THEMES[props.to]

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
      role="dialog"
      aria-live="polite"
      aria-label={`Carta evoluiu para ${newTheme.label}`}
      onClick={() => onDoneRef.current()}
    >
      {/* fundo escurecendo */}
      <div
        className="absolute inset-0 bg-black transition-opacity duration-500"
        style={{ opacity: phase === 'chegando' ? 0.55 : 0.82, backdropFilter: 'blur(6px)' }}
      />

      {/* halo colorido do novo tier */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-700"
        style={{
          background: `radial-gradient(circle, ${newTheme.glow}38 0%, transparent 68%)`,
          opacity: revealed ? 1 : 0,
        }}
      />

      {/* clarao do estouro */}
      <div
        className="pointer-events-none absolute inset-0 bg-white"
        style={{
          opacity: phase === 'estouro' ? 0.9 : 0,
          transition: phase === 'estouro' ? 'opacity 90ms ease-out' : 'opacity 420ms ease-out',
        }}
      />

      <div className="relative flex flex-col items-center">
        <div
          className="relative"
          style={{
            animation:
              phase === 'chegando'
                ? 'tierEnter 620ms cubic-bezier(.2,.9,.3,1.2) both'
                : phase === 'tremendo'
                  ? 'tierShake 1500ms linear both'
                  : phase === 'estouro'
                    ? 'tierPop 520ms cubic-bezier(.2,1.4,.4,1) both'
                    : 'none',
          }}
        >
          <PlayerCard
            name={props.name}
            club={props.club}
            nation={props.nation}
            attrs={props.attrs}
            best={props.best}
            isGoalkeeper={props.isGoalkeeper}
            photos={props.photos}
            forceTier={revealed ? props.to : props.from}
            width={280}
          />

          {/* branco tomando conta da carta antes do estouro */}
          <div
            className="pointer-events-none absolute inset-0 rounded-[14px] bg-white"
            style={{
              opacity: phase === 'tremendo' ? 1 : 0,
              animation: phase === 'tremendo' ? 'tierWhiten 1500ms ease-in both' : 'none',
              boxShadow: phase === 'tremendo' ? '0 0 70px 24px #ffffffcc' : 'none',
            }}
          />

          {/* faiscas */}
          {phase === 'estouro' &&
            sparks.map((s) => (
              <span
                key={s.id}
                className="pointer-events-none absolute left-1/2 top-1/2 rounded-full bg-white"
                style={
                  {
                    width: s.size,
                    height: s.size,
                    boxShadow: '0 0 10px 3px #ffffffcc',
                    animation: `tierSpark ${s.duration}ms cubic-bezier(.15,.75,.35,1) ${s.delay}ms both`,
                    '--spark-x': `${s.x}px`,
                    '--spark-y': `${s.y}px`,
                  } as React.CSSProperties
                }
              />
            ))}
        </div>

        {/* anuncio */}
        <div
          className="mt-7 text-center transition-all duration-500"
          style={{
            opacity: phase === 'revelado' ? 1 : 0,
            transform: phase === 'revelado' ? 'translateY(0)' : 'translateY(14px)',
          }}
        >
          <div className="text-[11px] font-bold uppercase tracking-[0.28em] text-white/60">
            Carta evoluída
          </div>
          <div
            className="mt-1.5 text-3xl font-black tracking-tight"
            style={{ color: newTheme.glow, textShadow: `0 0 26px ${newTheme.glow}70` }}
          >
            {newTheme.label.toUpperCase()}
          </div>
          <div className="mt-2.5 text-[11px] text-white/45">
            clique em qualquer lugar para fechar
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
