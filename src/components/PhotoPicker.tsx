'use client'

import { useRef, useState } from 'react'
import { PhotoError, previewUrl, uploadPhoto } from '@/lib/photos'
import { isSupabaseConfigured } from '@/lib/supabase'
import { TIERS, TIER_PHOTO_FIELD, TIER_THEMES, type Tier } from '@/lib/tiers'
import type { TierPhotos } from './PlayerCard'

interface Props {
  photos: TierPhotos
  onChange: (photos: TierPhotos) => void
  /** tier atual do jogador, para destacar qual foto está valendo agora */
  activeTier: Tier
}

export function PhotoPicker({ photos, onChange, activeTier }: Props) {
  const [busy, setBusy] = useState<Tier | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleFile(tier: Tier, file: File) {
    setBusy(tier)
    setError(null)
    try {
      // Com Supabase ligado a foto vai para o Storage e sobrevive ao salvar.
      // Sem ele, fica só no navegador — dá para ver a carta, não dá para guardar.
      const url = isSupabaseConfigured ? await uploadPhoto(file, tier) : await previewUrl(file)
      onChange({ ...photos, [TIER_PHOTO_FIELD[tier]]: url })
    } catch (e) {
      setError(e instanceof PhotoError ? e.message : 'Não consegui enviar essa imagem.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <section className="panel p-4">
      <header className="mb-3 flex flex-wrap items-baseline gap-2">
        <h2 className="text-sm font-bold">Fotos da carta</h2>
        <span className="text-[11px] text-fg-faint">
          uma para cada acabamento — a carta troca sozinha quando o overall sobe
        </span>
      </header>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {TIERS.map((tier) => (
          <PhotoSlot
            key={tier}
            tier={tier}
            url={photos[TIER_PHOTO_FIELD[tier]]}
            active={tier === activeTier}
            busy={busy === tier}
            onPick={(file) => void handleFile(tier, file)}
            onClear={() => onChange({ ...photos, [TIER_PHOTO_FIELD[tier]]: null })}
          />
        ))}
      </div>

      {error && <p className="mt-2.5 text-[12px] text-[#f87171]">{error}</p>}

      <p className="mt-2.5 text-[11px] leading-relaxed text-fg-faint">
        Pode ser qualquer imagem — uma selfie, o escudo do time, sua geladeira. Ela é reduzida
        no seu próprio navegador antes de subir, então não precisa se preocupar com o tamanho.
        {!isSupabaseConfigured && ' Sem o banco configurado, a foto fica só nesta aba.'}
      </p>
    </section>
  )
}

function PhotoSlot({
  tier,
  url,
  active,
  busy,
  onPick,
  onClear,
}: {
  tier: Tier
  url: string | null
  active: boolean
  busy: boolean
  onPick: (file: File) => void
  onClear: () => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const theme = TIER_THEMES[tier]

  return (
    <div className="group/slot">
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          const file = e.dataTransfer.files?.[0]
          if (file) onPick(file)
        }}
        className={`relative aspect-[3/4] overflow-hidden rounded-xl border-2 transition-all ${
          dragging ? 'scale-[1.03] border-gold' : active ? 'border-gold/60' : 'border-line'
        }`}
        style={{ background: theme.surface }}
      >
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- data URL ou Storage externo
          <img src={url} alt={`Foto ${theme.label}`} className="h-full w-full object-cover" />
        ) : (
          <div
            className="flex h-full w-full flex-col items-center justify-center gap-1 px-1 text-center"
            style={{ color: theme.inkSoft }}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6 opacity-60" fill="currentColor">
              <path d="M4 5h3l1.5-2h7L17 5h3a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm8 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z" />
            </svg>
            <span className="text-[10px] font-semibold opacity-70">sem foto</span>
          </div>
        )}

        {busy && (
          <div className="absolute inset-0 grid place-items-center bg-black/70 text-[11px] font-semibold text-white">
            enviando…
          </div>
        )}

        {/* ações no hover */}
        <div className="absolute inset-x-0 bottom-0 flex gap-px opacity-0 transition-opacity group-hover/slot:opacity-100 focus-within:opacity-100">
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="flex-1 bg-black/80 py-1 text-[10px] font-semibold text-white transition hover:bg-black"
          >
            {url ? 'trocar' : 'escolher'}
          </button>
          {url && (
            <button
              type="button"
              onClick={onClear}
              className="bg-black/80 px-2 py-1 text-[10px] font-semibold text-[#f87171] transition hover:bg-black"
              aria-label={`Remover foto ${theme.label}`}
            >
              ✕
            </button>
          )}
        </div>

        {active && (
          <span className="absolute right-1.5 top-1.5 rounded-full bg-gold px-1.5 py-px text-[9px] font-bold text-[#2a2003]">
            atual
          </span>
        )}
      </div>

      <div className="mt-1 text-center text-[11px] font-semibold" style={{ color: theme.edge }}>
        {theme.label}
      </div>
      <div className="text-center text-[9px] text-fg-faint">
        {theme.min}–{theme.max}
      </div>

      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.currentTarget.files?.[0]
          if (file) onPick(file)
          e.currentTarget.value = ''
        }}
      />
    </div>
  )
}
