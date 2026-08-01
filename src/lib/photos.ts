import { requireSupabase } from './supabase'
import type { Tier } from './tiers'

export const PHOTO_BUCKET = 'player-photos'

/** Lado maior da imagem depois do redimensionamento. */
const MAX_EDGE = 700
const JPEG_QUALITY = 0.85
/** O bucket recusa acima de 1 MB; paramos antes disso. */
const MAX_BYTES = 900_000

export class PhotoError extends Error {}

/**
 * Reduz a imagem no proprio navegador antes de enviar. Uma foto de celular tem
 * uns 4 MB; depois disto sobra algo entre 60 e 200 KB, o que cabe no limite do
 * bucket e deixa o carregamento da carta instantaneo.
 */
export async function prepareImage(file: File): Promise<Blob> {
  if (!file.type.startsWith('image/')) {
    throw new PhotoError('Esse arquivo não é uma imagem.')
  }

  const bitmap = await createImageBitmap(file).catch(() => {
    throw new PhotoError('Não consegui abrir essa imagem. Tente PNG, JPG ou WebP.')
  })

  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height))
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const ctx = canvas.getContext('2d')
  if (!ctx) throw new PhotoError('Seu navegador não conseguiu processar a imagem.')
  ctx.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY),
  )
  if (!blob) throw new PhotoError('Falha ao converter a imagem.')
  if (blob.size > MAX_BYTES) {
    throw new PhotoError('A imagem ficou grande demais mesmo depois de reduzida.')
  }
  return blob
}

function randomId(): string {
  const bytes = new Uint8Array(8)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Envia a foto e devolve a URL publica.
 * O caminho leva um id aleatorio para que trocar a foto nunca esbarre no cache
 * do CDN mostrando a imagem antiga.
 */
export async function uploadPhoto(file: File, tier: Tier): Promise<string> {
  const db = requireSupabase()
  const blob = await prepareImage(file)
  const path = `${tier}/${randomId()}.jpg`

  const { error } = await db.storage.from(PHOTO_BUCKET).upload(path, blob, {
    contentType: 'image/jpeg',
    cacheControl: '31536000',
    upsert: false,
  })
  if (error) throw new PhotoError(error.message)

  const { data } = db.storage.from(PHOTO_BUCKET).getPublicUrl(path)
  return data.publicUrl
}

/** Le a imagem como data URL, para pre-visualizar antes de salvar. */
export async function previewUrl(file: File): Promise<string> {
  const blob = await prepareImage(file)
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new PhotoError('Falha ao ler a imagem.'))
    reader.readAsDataURL(blob)
  })
}
