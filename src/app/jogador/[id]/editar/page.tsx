import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPlayer } from '@/lib/players'
import { Calculator } from '@/components/Calculator'

export const dynamic = 'force-dynamic'

export async function generateMetadata(props: PageProps<'/jogador/[id]/editar'>) {
  const { id } = await props.params
  const player = await getPlayer(id).catch(() => null)
  return { title: player ? `Editando ${player.name}` : 'Jogador não encontrado' }
}

export default async function EditarJogadorPage(props: PageProps<'/jogador/[id]/editar'>) {
  const { id } = await props.params
  const player = await getPlayer(id).catch(() => null)
  if (!player) notFound()

  return (
    <>
      <section className="mx-auto max-w-[1400px] px-4 pt-8 sm:px-6">
        <Link
          href={`/jogador/${player.id}`}
          className="text-[12px] text-fg-faint underline underline-offset-2 hover:text-fg-dim"
        >
          ← Voltar para a ficha
        </Link>
        <h1 className="mt-2 text-2xl font-black tracking-tight">
          Editando <span className="text-gold">{player.name}</span>
        </h1>
        <p className="mt-1.5 text-sm text-fg-dim">
          Só quem criou o jogador neste navegador consegue salvar as alterações.
        </p>
      </section>
      <Calculator initialPlayer={player} />
    </>
  )
}
