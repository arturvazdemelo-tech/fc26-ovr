import type { Metadata } from 'next'
import { PlayerList } from '@/components/PlayerList'

export const metadata: Metadata = {
  title: 'Jogadores salvos — Calculadora de OVR FC 26',
  description: 'Todos os jogadores criados na calculadora, do maior para o menor overall.',
}

export default function JogadoresPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-black tracking-tight">Jogadores salvos</h1>
      <p className="mt-1.5 text-sm text-fg-dim">
        Ranking de tudo que já foi criado nesta calculadora. Você só pode editar ou apagar os que
        criou neste navegador.
      </p>
      <PlayerList />
    </div>
  )
}
