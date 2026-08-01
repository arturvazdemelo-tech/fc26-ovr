'use client'

import type { Attributes } from '@/lib/attributes'
import { calcFaceStats, calcGkFaceStats, type PositionResult } from '@/lib/ovr'
import { TIER_PHOTO_FIELD, TIER_THEMES, themeForOvr, type Tier } from '@/lib/tiers'

export interface TierPhotos {
  photoBronze: string | null
  photoSilver: string | null
  photoGold: string | null
  photoIcon: string | null
}

interface Props {
  name: string
  club?: string
  nation?: string
  attrs: Attributes
  best: PositionResult
  isGoalkeeper: boolean
  photos?: Partial<TierPhotos>
  /** força um tier específico — usado na pré-visualização e na animação de evolução */
  forceTier?: Tier
  /** largura da carta em px; a altura acompanha */
  width?: number
}

const OUTFIELD: [string, keyof ReturnType<typeof calcFaceStats>][] = [
  ['RIT', 'pace'],
  ['FIN', 'shooting'],
  ['PAS', 'passing'],
  ['DRI', 'dribbling'],
  ['DEF', 'defending'],
  ['FÍS', 'physicality'],
]

const GK: [string, keyof ReturnType<typeof calcGkFaceStats>][] = [
  ['ELA', 'diving'],
  ['MAN', 'handling'],
  ['CHU', 'kicking'],
  ['REF', 'reflexes'],
  ['VEL', 'speed'],
  ['POS', 'positioning'],
]

export function PlayerCard({
  name,
  club,
  nation,
  attrs,
  best,
  isGoalkeeper,
  photos,
  forceTier,
  width = 250,
}: Props) {
  const theme = forceTier ? TIER_THEMES[forceTier] : themeForOvr(best.ovr)

  const photo = photos?.[TIER_PHOTO_FIELD[theme.id]] ?? null

  const stats = isGoalkeeper
    ? GK.map(([label, key]) => ({ label, value: calcGkFaceStats(attrs)[key] }))
    : OUTFIELD.map(([label, key]) => ({ label, value: calcFaceStats(attrs)[key] }))

  const isLightTier = theme.id === 'icon'

  return (
    <div
      className="relative select-none"
      style={{ width, aspectRatio: '250 / 344' }}
      data-tier={theme.id}
    >
      {/* moldura */}
      <div
        className="absolute inset-0 rounded-[14px] shadow-[0_20px_50px_-14px_#000e]"
        style={{ background: theme.frame }}
      />

      {/* superficie interna */}
      <div
        className="absolute inset-[3px] overflow-hidden rounded-[12px]"
        style={{ background: theme.surface }}
      >
        {/* textura diagonal sutil */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(115deg, #fff0 0 12px, #ffffff22 12px 13px, #fff0 13px 26px)',
          }}
        />

        {/* foto do jogador */}
        <div className="absolute inset-x-0 top-0 h-[58%]">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- URL externa do Storage, sem otimizacao do Next
            <img
              src={photo}
              alt=""
              className="h-full w-full object-cover object-top"
              style={{
                maskImage: 'linear-gradient(180deg, #000 68%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(180deg, #000 68%, transparent 100%)',
              }}
            />
          ) : (
            <div className="flex h-full w-full items-end justify-center pb-4">
              <PlayerSilhouette color={theme.inkSoft} />
            </div>
          )}
        </div>

        {/* overall + posicao, sobrepostos a esquerda */}
        <div className="absolute left-3 top-2.5 text-center leading-none drop-shadow-[0_2px_6px_#0009]">
          <div
            className="tnum text-[38px] font-black tracking-tighter"
            style={{ color: theme.ink }}
          >
            {best.ovr}
          </div>
          <div
            className="mt-0.5 text-[12px] font-bold tracking-widest"
            style={{ color: theme.ink }}
          >
            {best.meta.labelPt}
          </div>
          <div
            className="mx-auto mt-1.5 h-px w-5"
            style={{ background: theme.inkSoft, opacity: 0.7 }}
          />
          {best.bonus > 0 && (
            <div className="mt-1 text-[8px] font-bold" style={{ color: theme.inkSoft }}>
              +{best.bonus} rep
            </div>
          )}
        </div>

        {/* nome */}
        <div className="absolute inset-x-0 top-[57%] px-3">
          <div
            className="truncate text-center text-[16px] font-extrabold uppercase tracking-wide"
            style={{ color: theme.ink }}
            title={name}
          >
            {name.trim() || 'Sem nome'}
          </div>
          <div
            className="mx-auto mt-1 h-px w-[85%]"
            style={{ background: theme.inkSoft, opacity: 0.45 }}
          />
        </div>

        {/* os seis numeros */}
        <div className="absolute inset-x-0 top-[66%] px-3.5">
          <div className="grid grid-cols-6 gap-x-1">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div
                  className="text-[9px] font-bold tracking-wider"
                  style={{ color: theme.inkSoft }}
                >
                  {s.label}
                </div>
                <div
                  className="tnum text-[16px] font-black leading-tight"
                  style={{ color: theme.ink }}
                >
                  {s.value}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* rodape: selecao e clube */}
        <div
          className="absolute inset-x-0 bottom-2 flex items-center justify-center gap-2 px-3 text-[9px] font-semibold uppercase tracking-wider"
          style={{ color: theme.inkSoft }}
        >
          {nation && <span className="max-w-[45%] truncate">{nation}</span>}
          {nation && club && (
            <span
              className="h-2.5 w-px"
              style={{ background: theme.inkSoft, opacity: 0.5 }}
            />
          )}
          {club && <span className="max-w-[45%] truncate">{club}</span>}
        </div>

        {/* brilho de vidro */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: isLightTier
              ? 'linear-gradient(200deg, #ffffff55 0%, transparent 42%)'
              : 'linear-gradient(200deg, #ffffff28 0%, transparent 38%)',
          }}
        />
      </div>
    </div>
  )
}

function PlayerSilhouette({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 64 64" className="h-[72%] opacity-30" fill={color} aria-hidden="true">
      <circle cx="32" cy="19" r="12" />
      <path d="M32 34c-12 0-21 7.6-21 17v13h42V51c0-9.4-9-17-21-17Z" />
    </svg>
  )
}
