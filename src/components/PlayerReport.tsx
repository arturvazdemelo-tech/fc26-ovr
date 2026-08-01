'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ATTRIBUTE_GROUPS, ATTRIBUTE_META } from '@/lib/attributes'
import { PLAYSTYLE_BY_ID } from '@/lib/playstyles'
import { calcAllPositions, bestPosition, type Position } from '@/lib/ovr'
import { ratingBg, ratingColor } from '@/lib/format'
import { getEditToken, type SavedPlayer } from '@/lib/players'
import { PlayerCard } from './PlayerCard'
import { PositionBoard } from './PositionBoard'

export function PlayerReport({ player }: { player: SavedPlayer }) {
  const options = {
    internationalReputation: player.internationalReputation,
    potential: player.potential,
  }
  const results = calcAllPositions(player.attributes, options)
  const best = bestPosition(player.attributes, {
    ...options,
    isGoalkeeper: player.isGoalkeeper,
  })
  const [focus, setFocus] = useState<Position>(best.position)
  const canEdit = Boolean(getEditToken(player.id))

  const groups = ATTRIBUTE_GROUPS.filter((g) => player.isGoalkeeper || g.id !== 'goalkeeping')

  return (
    <div className="mt-4 grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
      <div className="space-y-4">
        <div className="flex justify-center">
          <PlayerCard
            name={player.name}
            club={player.club}
            nation={player.nation}
            attrs={player.attributes}
            best={best}
            isGoalkeeper={player.isGoalkeeper}
            photos={{
              photoBronze: player.photoBronze,
              photoSilver: player.photoSilver,
              photoGold: player.photoGold,
              photoIcon: player.photoIcon,
            }}
          />
        </div>

        <PlayStylesSummary ids={player.playstyles} plusIds={player.playstylesPlus} />

        <section className="panel divide-y divide-line/60 text-[13px]">
          <Row label="Idade" value={player.age ? `${player.age} anos` : '—'} />
          <Row label="Altura" value={player.heightCm ? `${player.heightCm} cm` : '—'} />
          <Row label="Peso" value={player.weightKg ? `${player.weightKg} kg` : '—'} />
          <Row label="Pé bom" value={player.preferredFoot} />
          <Row label="Perna ruim" value={'★'.repeat(player.weakFoot)} />
          <Row label="Dribles" value={'★'.repeat(player.skillMoves)} />
          <Row label="Reputação" value={'★'.repeat(player.internationalReputation)} />
          <Row label="Potencial" value={player.potential ? String(player.potential) : '—'} />
        </section>

        {canEdit && (
          <Link
            href={`/jogador/${player.id}/editar`}
            className="block rounded-lg bg-gold px-3 py-2 text-center text-[13px] font-bold text-[#2a2003] transition hover:brightness-110"
          >
            Editar este jogador
          </Link>
        )}
      </div>

      <div className="min-w-0 space-y-5">
        <PositionBoard results={results} focus={focus} onFocus={setFocus} />

        <section className="panel">
          <header className="border-b border-line px-4 py-3">
            <h2 className="text-sm font-bold">Atributos</h2>
          </header>
          <div className="grid gap-x-8 gap-y-4 p-4 sm:grid-cols-2 xl:grid-cols-3">
            {groups.map((group) => (
              <div key={group.id} className="min-w-0">
                <div className="mb-1.5 flex items-baseline gap-2 border-b border-line/70 pb-1.5">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ background: group.accent }}
                  />
                  <h3 className="text-[12px] font-bold uppercase tracking-wider">{group.label}</h3>
                </div>
                {group.attributes.map((key) => {
                  const value = player.attributes[key]
                  return (
                    <div key={key} className="flex items-center gap-2 py-1">
                      <span className="min-w-0 flex-1 truncate text-[13px] text-fg-dim">
                        {ATTRIBUTE_META[key].label}
                      </span>
                      <span
                        className="tnum w-9 rounded-md py-0.5 text-center text-[12px] font-bold"
                        style={{ color: ratingColor(value), background: ratingBg(value) }}
                      >
                        {value}
                      </span>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

function PlayStylesSummary({ ids, plusIds }: { ids: string[]; plusIds: string[] }) {
  if (!ids.length && !plusIds.length) return null

  return (
    <section className="panel p-3">
      <h2 className="mb-2 text-[12px] font-bold uppercase tracking-wider text-fg-faint">
        PlayStyles
      </h2>
      <div className="flex flex-wrap gap-1.5">
        {plusIds.map((id) => {
          const ps = PLAYSTYLE_BY_ID[id]
          return (
            <span
              key={id}
              className="flex items-center gap-1 rounded-md border border-gold/60 bg-gold/10 px-2 py-1 text-[11px] font-semibold text-gold"
              title={ps?.effect}
            >
              {ps?.pt ?? id}
              <span className="rounded bg-gold px-1 text-[9px] font-black text-[#2a2003]">+</span>
            </span>
          )
        })}
        {ids.map((id) => {
          const ps = PLAYSTYLE_BY_ID[id]
          return (
            <span
              key={id}
              className="rounded-md border border-pitch/40 bg-pitch/[0.08] px-2 py-1 text-[11px] font-semibold text-pitch"
              title={ps?.effect}
            >
              {ps?.pt ?? id}
            </span>
          )
        })}
      </div>
    </section>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between px-4 py-2">
      <span className="text-fg-faint">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  )
}
