import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import Link from 'next/link'
import { ATTRIBUTE_KEYS } from '@/lib/attributes'
import { POSITIONS } from '@/lib/ovr'
import './globals.css'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Calculadora de OVR — FC 26',
  // contagens vindas do código: escrever à mão já rendeu uma descrição desatualizada
  description:
    `Preencha os ${ATTRIBUTE_KEYS.length} atributos individuais de um jogador do EA SPORTS FC 26 ` +
    `e veja o overall calculado automaticamente nas ${POSITIONS.length} posições, com carta, ` +
    `PlayStyles e fotos próprias para cada acabamento.`,
}

function TopBar() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-[#070b12de] backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="card-shine grid h-7 w-7 place-items-center rounded-md text-[11px] font-black text-[#2a2003]">
            26
          </span>
          <span className="text-sm font-bold tracking-tight">
            Calculadora de <span className="text-gold">OVR</span>
          </span>
        </Link>

        <nav className="ml-auto flex items-center gap-1 text-[13px]">
          <Link
            href="/"
            className="rounded-lg px-3 py-1.5 text-fg-dim transition hover:bg-white/5 hover:text-fg"
          >
            Calculadora
          </Link>
          <Link
            href="/jogadores"
            className="rounded-lg px-3 py-1.5 text-fg-dim transition hover:bg-white/5 hover:text-fg"
          >
            Jogadores
          </Link>
          <Link
            href="/metodologia"
            className="rounded-lg px-3 py-1.5 text-fg-dim transition hover:bg-white/5 hover:text-fg"
          >
            Metodologia
          </Link>
        </nav>
      </div>
    </header>
  )
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <TopBar />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-line px-4 py-6 text-center text-xs text-fg-faint sm:px-6">
          Projeto não oficial, sem vínculo com a EA SPORTS. Os pesos por posição são a
          engenharia reversa feita pela comunidade — veja a{' '}
          <Link href="/metodologia" className="text-fg-dim underline underline-offset-2">
            metodologia
          </Link>
          .
        </footer>
      </body>
    </html>
  )
}
