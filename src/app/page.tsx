import { Calculator } from '@/components/Calculator'
import { ATTRIBUTE_KEYS } from '@/lib/attributes'
import { POSITIONS } from '@/lib/ovr'

export default function Home() {
  return (
    <>
      <section className="mx-auto max-w-[1400px] px-4 pt-8 sm:px-6">
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
          Monte um jogador do <span className="text-gold">FC 26</span> e veja o OVR em toda
          posição
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fg-dim">
          Preencha os {ATTRIBUTE_KEYS.length} atributos individuais — não os seis números da
          carta. O overall de cada uma das {POSITIONS.length} posições é recalculado a cada
          ajuste, junto com a decomposição de onde cada ponto está vindo.
        </p>
      </section>
      <Calculator />
    </>
  )
}
