'use client'

import type { Attributes } from '@/lib/attributes'
import { calcFaceStats, calcGkFaceStats, type PositionResult } from '@/lib/ovr'

interface Props {
  name: string
  club?: string
  nation?: string
  attrs: Attributes
  best: PositionResult
  isGoalkeeper: boolean
}

const OUTFIELD_LABELS: [string, keyof ReturnType<typeof calcFaceStats>][] = [
  ['RIT', 'pace'],
  ['FIN', 'shooting'],
  ['PAS', 'passing'],
  ['DRI', 'dribbling'],
  ['DEF', 'defending'],
  ['FIS', 'physicality'],
]

const GK_LABELS: [string, keyof ReturnType<typeof calcGkFaceStats>][] = [
  ['ELA', 'diving'],
  ['MAN', 'handling'],
  ['CHU', 'kicking'],
  ['REF', 'reflexes'],
  ['VEL', 'speed'],
  ['POS', 'positioning'],
]

export function PlayerCard({ name, club, nation, attrs, best, isGoalkeeper }: Props) {
  const stats = isGoalkeeper
    ? GK_LABELS.map(([label, key]) => ({ label, value: calcGkFaceStats(attrs)[key] }))
    : OUTFIELD_LABELS.map(([label, key]) => ({ label, value: calcFaceStats(attrs)[key] }))

  return (
    <div className="card-shine relative mx-auto w-full max-w-[248px] overflow-hidden rounded-[18px] p-[1.5px] shadow-[0_18px_46px_-12px_#000c]">
      <div className="relative rounded-[16.5px] bg-gradient-to-b from-[#2a2003] via-[#191203] to-[#0e0a01] px-4 pb-4 pt-5">
        {/* topo: overall + posicao */}
        <div className="flex items-start gap-3">
          <div className="text-center leading-none">
            <div className="tnum text-[46px] font-black tracking-tighter text-[#f7e3a8]">
              {best.ovr}
            </div>
            <div className="mt-0.5 text-[13px] font-bold tracking-wide text-[#d9b95f]">
              {best.meta.labelPt}
            </div>
            {best.bonus > 0 && (
              <div className="mt-1 text-[9px] font-semibold text-[#b08f3f]">
                inclui +{best.bonus} rep.
              </div>
            )}
          </div>

          <div className="mt-1 flex-1 border-l border-[#ffffff1f] pl-3">
            <div className="text-[10px] uppercase tracking-widest text-[#b08f3f]">
              {best.meta.name}
            </div>
            {nation && (
              <div className="mt-2 truncate text-[11px] text-[#e6d4a1]" title={nation}>
                {nation}
              </div>
            )}
            {club && (
              <div className="truncate text-[11px] text-[#c0a463]" title={club}>
                {club}
              </div>
            )}
          </div>
        </div>

        {/* nome */}
        <div className="mt-4 truncate border-b border-[#ffffff1f] pb-2 text-center text-[17px] font-extrabold uppercase tracking-wide text-[#fdf3d8]">
          {name.trim() || 'Sem nome'}
        </div>

        {/* 6 stats da carta */}
        <div className="mt-3 grid grid-cols-2 gap-x-5 gap-y-1.5">
          {stats.map((s) => (
            <div key={s.label} className="flex items-baseline justify-between">
              <span className="text-[11px] font-bold tracking-wider text-[#c0a463]">{s.label}</span>
              <span className="tnum text-[17px] font-black leading-none text-[#fdf3d8]">
                {s.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
