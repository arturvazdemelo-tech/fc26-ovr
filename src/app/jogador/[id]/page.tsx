import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPlayer } from '@/lib/players'
import { PlayerReport } from '@/components/PlayerReport'

export const dynamic = 'force-dynamic'

export async function generateMetadata(props: PageProps<'/jogador/[id]'>) {
  const { id } = await props.params
  const player = await getPlayer(id).catch(() => null)
  if (!player) return { title: 'Jogador não encontrado' }
  return {
    title: `${player.name} — ${player.bestOvr} de overall`,
    description: `${player.name}${player.club ? ` (${player.club})` : ''}: overall ${player.bestOvr} como ${player.bestPosition}, calculado a partir dos 35 atributos do FC 26.`,
  }
}

export default async function JogadorPage(props: PageProps<'/jogador/[id]'>) {
  const { id } = await props.params
  const player = await getPlayer(id).catch(() => null)
  if (!player) notFound()

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6">
      <Link
        href="/jogadores"
        className="text-[12px] text-fg-faint underline underline-offset-2 hover:text-fg-dim"
      >
        ← Todos os jogadores
      </Link>
      <PlayerReport player={player} />
    </div>
  )
}
