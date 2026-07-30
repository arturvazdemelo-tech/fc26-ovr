'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { POSITION_META, type Position } from '@/lib/ovr'
import { ratingBg, ratingColor } from '@/lib/format'
import { deletePlayer, getEditToken, listPlayers, type SavedPlayer } from '@/lib/players'
import { isSupabaseConfigured } from '@/lib/supabase'

export function PlayerList() {
  // Sem Supabase configurado nao ha o que buscar: ja nasce resolvido e vazio.
  const [players, setPlayers] = useState<SavedPlayer[] | null>(
    isSupabaseConfigured ? null : [],
  )
  const [error, setError] = useState<string | null>(
    isSupabaseConfigured ? null : 'Supabase não configurado.',
  )
  const [query, setQuery] = useState('')
  const [onlyMine, setOnlyMine] = useState(false)

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let cancelled = false
    listPlayers()
      .then((rows) => {
        if (!cancelled) setPlayers(rows)
      })
      .catch((e: unknown) => {
        if (cancelled) return
        setError(e instanceof Error ? e.message : 'Falha ao carregar.')
        setPlayers([])
      })
    return () => {
      cancelled = true
    }
  }, [])

  const visible = useMemo(() => {
    if (!players) return []
    const q = query.trim().toLowerCase()
    return players.filter((p) => {
      if (onlyMine && !getEditToken(p.id)) return false
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        p.club.toLowerCase().includes(q) ||
        p.nation.toLowerCase().includes(q)
      )
    })
  }, [players, query, onlyMine])

  async function handleDelete(p: SavedPlayer) {
    if (!window.confirm(`Apagar "${p.name}"? Isso não tem volta.`)) return
    try {
      await deletePlayer(p.id)
      setPlayers((prev) => prev?.filter((x) => x.id !== p.id) ?? null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao apagar.')
    }
  }

  if (players === null) {
    return <p className="mt-8 text-sm text-fg-faint">Carregando…</p>
  }

  return (
    <>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.currentTarget.value)}
          placeholder="Buscar por nome, clube ou seleção"
          className="min-w-[220px] flex-1 rounded-lg border border-line bg-black/25 px-3 py-2 text-[13px] outline-none transition focus:border-gold/60"
        />
        <button
          type="button"
          onClick={() => setOnlyMine((v) => !v)}
          aria-pressed={onlyMine}
          className={`rounded-lg border px-3 py-2 text-[12px] font-semibold transition ${
            onlyMine ? 'border-gold/50 bg-gold/10 text-gold' : 'border-line text-fg-dim hover:bg-white/5'
          }`}
        >
          Só os meus
        </button>
      </div>

      {error && <p className="mt-4 text-[13px] text-[#f87171]">{error}</p>}

      {visible.length === 0 ? (
        <p className="mt-8 text-sm text-fg-faint">
          {players.length === 0
            ? 'Nenhum jogador salvo ainda. '
            : 'Nenhum jogador bate com o filtro. '}
          <Link href="/" className="text-fg-dim underline underline-offset-2">
            Criar um agora
          </Link>
        </p>
      ) : (
        <ul className="mt-5 space-y-2">
          {visible.map((p, i) => {
            const meta = POSITION_META[p.bestPosition as Position]
            const mine = Boolean(getEditToken(p.id))
            return (
              <li
                key={p.id}
                className="panel flex items-center gap-3 px-3 py-2.5 transition hover:border-line/80"
              >
                <span className="tnum w-6 shrink-0 text-center text-[12px] text-fg-faint">
                  {i + 1}
                </span>

                <span
                  className="tnum w-11 shrink-0 rounded-md py-1 text-center text-[16px] font-black"
                  style={{ color: ratingColor(p.bestOvr), background: ratingBg(p.bestOvr) }}
                >
                  {p.bestOvr}
                </span>

                <span className="w-12 shrink-0 rounded-md border border-line py-0.5 text-center text-[11px] font-bold text-fg-dim">
                  {meta?.labelPt ?? p.bestPosition}
                </span>

                <div className="min-w-0 flex-1">
                  <Link
                    href={`/jogador/${p.id}`}
                    className="block truncate text-[14px] font-semibold hover:text-gold"
                  >
                    {p.name}
                  </Link>
                  <div className="truncate text-[11px] text-fg-faint">
                    {[p.club, p.nation, p.age ? `${p.age} anos` : null].filter(Boolean).join(' · ') ||
                      '—'}
                  </div>
                </div>

                {mine && (
                  <>
                    <Link
                      href={`/jogador/${p.id}/editar`}
                      className="shrink-0 rounded-md border border-line px-2 py-1 text-[11px] text-fg-dim transition hover:bg-white/5"
                    >
                      Editar
                    </Link>
                    <button
                      type="button"
                      onClick={() => void handleDelete(p)}
                      className="shrink-0 rounded-md border border-line px-2 py-1 text-[11px] text-fg-faint transition hover:border-[#f87171]/50 hover:text-[#f87171]"
                    >
                      Apagar
                    </button>
                  </>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
