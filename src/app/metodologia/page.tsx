import type { Metadata } from 'next'
import Link from 'next/link'
import { ATTRIBUTE_KEYS, ATTRIBUTE_META } from '@/lib/attributes'
import {
  FACE_STAT_WEIGHTS,
  POSITIONS,
  POSITION_META,
  attributesWithoutPositionalWeight,
  positionWeights,
} from '@/lib/ovr'

export const metadata: Metadata = {
  title: 'Metodologia — Calculadora de OVR FC 26',
  description:
    'De onde vêm os pesos usados para calcular o overall, o que está confirmado, o que é aproximação e onde a conta pode errar.',
}

const FACE_LABELS: Record<string, string> = {
  pace: 'Ritmo (RIT)',
  shooting: 'Finalização (FIN)',
  passing: 'Passe (PAS)',
  dribbling: 'Drible (DRI)',
  defending: 'Defesa (DEF)',
  physicality: 'Físico (FIS)',
}

export default function MetodologiaPage() {
  const unused = attributesWithoutPositionalWeight(ATTRIBUTE_KEYS)

  return (
    <div className="mx-auto max-w-[860px] px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-black tracking-tight">Metodologia</h1>
      <p className="mt-2 text-sm leading-relaxed text-fg-dim">
        A EA nunca publicou a fórmula do overall. Tudo aqui é engenharia reversa da comunidade.
        Esta página separa o que está <strong className="text-pitch">confirmado</strong> do que é{' '}
        <strong className="text-gold">aproximação</strong>, para você saber exatamente quanto
        confiar em cada número.
      </p>

      {/* ------------------------------------------------------ os 6 da carta */}
      <Section
        title="Os seis números da carta"
        badge="confirmado"
        badgeTone="ok"
        lead="Cada um dos seis stats grandes é uma média ponderada fixa dos atributos individuais. Esses pesos reproduzem ao ponto exato as cartas reais do jogo."
      >
        <p className="text-[13px] leading-relaxed text-fg-dim">
          Testamos contra Mbappé, De Bruyne, Kimmich e Haaland no FC 26, e contra Messi no FIFA 20
          — os seis números batem sem desvio. Esses casos estão no conjunto de testes automatizados
          do projeto, então uma mudança acidental nos pesos quebra o build.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {Object.entries(FACE_STAT_WEIGHTS).map(([stat, weights]) => (
            <div key={stat} className="panel p-3">
              <h3 className="mb-2 text-[12px] font-bold uppercase tracking-wider text-gold">
                {FACE_LABELS[stat]}
              </h3>
              <ul className="space-y-1">
                {Object.entries(weights)
                  .sort((a, b) => b[1] - a[1])
                  .map(([key, weight]) => (
                    <li key={key} className="flex justify-between text-[12px]">
                      <span className="text-fg-dim">
                        {ATTRIBUTE_META[key as keyof typeof ATTRIBUTE_META].label}
                      </span>
                      <span className="tnum font-semibold">{weight}%</span>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>

        <Callout>
          <strong>Reações e Compostura pesam 0%.</strong> Elas aparecem no grupo Drible na base de
          dados do jogo, mas não mexem no número DRI da carta — só no overall e na jogabilidade.
          Por isso o app mostra as duas com o resto do grupo, mas elas não movem o DRI quando você
          as ajusta.
        </Callout>

        <Callout>
          <strong>A velocidade do goleiro é um atributo próprio.</strong> Não é a média da
          aceleração com a velocidade de corrida. Courtois no FIFA 23 tem 52 de VEL na carta, com
          52 de velocidade de goleiro — mas 42 de aceleração e 52 de velocidade, que dariam 47,5
          pela fórmula de ritmo. Por isso este app trata a velocidade de goleiro como o 35º
          atributo, com campo próprio.
        </Callout>
      </Section>

      {/* --------------------------------------------------- pesos por posição */}
      <Section
        title="O overall por posição"
        badge="aproximação"
        badgeTone="warn"
        lead="Cada posição usa um subconjunto diferente dos atributos, com pesos próprios que somam 100%."
      >
        <p className="text-[13px] leading-relaxed text-fg-dim">
          Os pesos vêm do blueprint do calculador do sofifa, publicado em código aberto e conferido
          contra o JavaScript original. É a única tabela literal e auditável que existe — as demais
          calculadoras online ou usam só os seis números da carta (impreciso) ou não mostram de
          onde tiraram os valores.
        </p>
        <p className="mt-2 text-[13px] leading-relaxed text-fg-dim">
          <strong className="text-fg">A ressalva honesta:</strong> essa tabela é do FIFA 18, e a EA
          mexe nesses coeficientes entre edições — o peso da Finalização no centroavante, por
          exemplo, foi de 18% no FIFA 18 para 20% no FIFA 19. Não existe tabela publicada para o FC
          26. Então trate o overall por posição como uma estimativa muito boa da hierarquia
          (qual posição serve melhor ao jogador, e por quanto), não como o número exato que o jogo
          mostraria.
        </p>

        <div className="mt-4 space-y-3">
          {POSITIONS.map((position) => {
            const weights = [...positionWeights(position).entries()].sort((a, b) => b[1] - a[1])
            return (
              <div key={position} className="panel p-3">
                <h3 className="mb-2 flex items-baseline gap-2">
                  <span className="rounded-md border border-line px-1.5 py-0.5 text-[11px] font-bold text-gold">
                    {POSITION_META[position].labelPt}
                  </span>
                  <span className="text-[13px] font-semibold">{POSITION_META[position].name}</span>
                  <span className="ml-auto text-[11px] text-fg-faint">
                    {weights.length} atributos
                  </span>
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {weights.map(([key, weight]) => (
                    <span
                      key={key}
                      className="rounded-md border border-line bg-white/[0.03] px-2 py-0.5 text-[11px] text-fg-dim"
                    >
                      {ATTRIBUTE_META[key].label}{' '}
                      <span className="tnum font-bold text-fg">{(weight * 100).toFixed(0)}%</span>
                    </span>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </Section>

      {/* ------------------------------------------------------------ ajustes */}
      <Section
        title="O que é somado depois da média"
        badge="aproximação"
        badgeTone="warn"
        lead="O overall não é só a média ponderada."
      >
        <ol className="space-y-3 text-[13px] leading-relaxed text-fg-dim">
          <li>
            <strong className="text-fg">1. Arredondamento.</strong> A média ponderada é arredondada
            para o inteiro mais próximo <em>antes</em> de qualquer bônus. Meio ponto sobe: 87,66
            vira 88, e 64,5 vira 65.
          </li>
          <li>
            <strong className="text-fg">2. Reputação internacional.</strong> Vale até +3, e não é
            linear — depende tanto das estrelas quanto da faixa do rating base. Um jogador 5
            estrelas com base 40 ganha +1; com base 80 ganha +3. Uma e duas estrelas nunca dão
            bônus.
          </li>
          <li>
            <strong className="text-fg">3. Potencial como teto.</strong> Se você preencher o
            potencial, nenhuma posição passa desse valor. Deixe em branco para não aplicar teto.
          </li>
        </ol>

        <table className="mt-4 w-full border-collapse text-[12px]">
          <thead>
            <tr className="border-b border-line text-left text-fg-faint">
              <th className="py-1.5 font-semibold">Rating base</th>
              <th className="py-1.5 text-center font-semibold">1★</th>
              <th className="py-1.5 text-center font-semibold">2★</th>
              <th className="py-1.5 text-center font-semibold">3★</th>
              <th className="py-1.5 text-center font-semibold">4★</th>
              <th className="py-1.5 text-center font-semibold">5★</th>
            </tr>
          </thead>
          <tbody className="tnum">
            {[
              ['1–28', 0, 0, 0, 0, 0],
              ['29–33', 0, 0, 0, 0, 1],
              ['34–49', 0, 0, 0, 1, 1],
              ['50–66', 0, 0, 1, 1, 2],
              ['67–74', 0, 0, 1, 2, 2],
              ['75–99', 0, 0, 1, 2, 3],
            ].map((row) => (
              <tr key={row[0] as string} className="border-b border-line/50">
                <td className="py-1.5 text-fg-dim">{row[0]}</td>
                {row.slice(1).map((v, i) => (
                  <td
                    key={i}
                    className={`py-1.5 text-center ${v === 0 ? 'text-fg-faint' : 'font-bold text-gold'}`}
                  >
                    {v === 0 ? '—' : `+${v}`}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      {/* ------------------------------------------------------ o que não conta */}
      <Section title="Atributos que não mexem em nenhum overall" badge="" badgeTone="none" lead="">
        <p className="text-[13px] leading-relaxed text-fg-dim">
          Estes {unused.length} atributos não aparecem na tabela de peso de nenhuma das 15
          posições. Subir qualquer um deles não muda o overall em lugar nenhum — o que não quer
          dizer que sejam inúteis: alguns entram nos seis números da carta, e todos mexem na
          jogabilidade.
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {unused.map((key) => (
            <span
              key={key}
              className="rounded-md border border-line bg-white/[0.03] px-2 py-1 text-[12px] text-fg-dim"
            >
              {ATTRIBUTE_META[key].label}
            </span>
          ))}
        </div>
      </Section>

      {/* ---------------------------------------------------------- não entra */}
      <Section
        title="O que este cálculo não considera"
        badge=""
        badgeTone="none"
        lead="Para você não se surpreender com uma diferença em relação ao jogo."
      >
        <ul className="space-y-2 text-[13px] leading-relaxed text-fg-dim">
          <li>
            <strong className="text-fg">Roles e Arquétipos não entram na fórmula.</strong> No FC 26
            eles definem quais atributos crescem e até onde, e mudam a jogabilidade — mas o
            overall continua sendo posição + atributos + reputação. A influência é indireta.
          </li>
          <li>
            <strong className="text-fg">PlayStyles não somam overall.</strong> São modificadores de
            jogabilidade destravados por atributos, não parcelas da conta.
          </li>
          <li>
            <strong className="text-fg">Clubes/Carreira de jogador é outro sistema.</strong> Lá o
            jogo mostra um overall por posição para o mesmo arquétipo, com regras próprias.
          </li>
          <li>
            <strong className="text-fg">Química e cartas especiais</strong> não são modeladas —
            isto calcula o overall base do jogador.
          </li>
        </ul>
      </Section>

      <div className="mt-8 border-t border-line pt-5 text-[12px] leading-relaxed text-fg-faint">
        <p className="font-semibold text-fg-dim">Fontes principais</p>
        <ul className="mt-1.5 space-y-1">
          <li>
            Pesos por posição:{' '}
            <a
              href="https://github.com/kevinheavey/fifa18_player_rating_calculator"
              className="underline underline-offset-2 hover:text-fg-dim"
              target="_blank"
              rel="noreferrer noopener"
            >
              blueprint do calculador do sofifa (código aberto)
            </a>
          </li>
          <li>
            Pesos dos seis números da carta:{' '}
            <a
              href="https://fifauteam.com/fc-26-attributes/"
              className="underline underline-offset-2 hover:text-fg-dim"
              target="_blank"
              rel="noreferrer noopener"
            >
              FIFAUTeam
            </a>{' '}
            e{' '}
            <a
              href="https://supercoinsy.com/article/ea-sports-fc-25-player-attributes"
              className="underline underline-offset-2 hover:text-fg-dim"
              target="_blank"
              rel="noreferrer noopener"
            >
              SuperCoinsy
            </a>
            , validados numericamente contra cartas reais
          </li>
          <li>
            Lista de atributos:{' '}
            <a
              href="https://www.fifplay.com/fc-26-attributes/"
              className="underline underline-offset-2 hover:text-fg-dim"
              target="_blank"
              rel="noreferrer noopener"
            >
              FIFPlay
            </a>
          </li>
        </ul>
        <p className="mt-4">
          Projeto não oficial, sem qualquer vínculo com a EA SPORTS.{' '}
          <Link href="/" className="underline underline-offset-2 hover:text-fg-dim">
            Voltar para a calculadora
          </Link>
          .
        </p>
      </div>
    </div>
  )
}

function Section({
  title,
  badge,
  badgeTone,
  lead,
  children,
}: {
  title: string
  badge: string
  badgeTone: 'ok' | 'warn' | 'none'
  lead: string
  children: React.ReactNode
}) {
  return (
    <section className="mt-9">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-bold">{title}</h2>
        {badgeTone !== 'none' && (
          <span
            className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
              badgeTone === 'ok'
                ? 'border-pitch/40 bg-pitch/10 text-pitch'
                : 'border-gold/40 bg-gold/10 text-gold'
            }`}
          >
            {badge}
          </span>
        )}
      </div>
      {lead && <p className="mt-1.5 text-[13px] leading-relaxed text-fg-dim">{lead}</p>}
      <div className="mt-3">{children}</div>
    </section>
  )
}

function Callout({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-3 rounded-lg border border-line bg-white/[0.03] px-3 py-2.5 text-[12px] leading-relaxed text-fg-dim">
      {children}
    </p>
  )
}
