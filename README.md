# Calculadora de OVR — EA SPORTS FC 26

Preencha os **35 atributos individuais** de um jogador e veja o overall calculado
automaticamente nas **15 posições**, junto com os seis números da carta e a
decomposição de onde cada ponto do OVR está vindo.

Não é uma calculadora dos seis números da carta: são os atributos de verdade
(Aceleração, Finalização, Consciência defensiva, Compostura…), agrupados como no jogo.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind 4 · Supabase (Postgres) · Vercel

---

## O que ele faz

- **35 atributos** agrupados em Ritmo, Finalização, Passe, Drible, Defesa, Físico e Goleiro.
- **OVR nas 15 posições** (GOL, ZAG, LD/LE, ALD/ALE, VOL, MC, MEI, MD/ME, PD/PE, SA, ATA),
  recalculado a cada ajuste, em lista ordenada ou mapa de campo.
- **Os seis números da carta**, com fórmulas validadas contra cartas reais do FC 26.
- **Decomposição do OVR**: quanto cada atributo vale na posição em foco, quantos pontos
  entrega hoje e quanto ainda dá para ganhar.
- **Reputação internacional** (tabela 2D real, não linear) e **potencial** como teto.
- **Salvar, compartilhar e ranquear** jogadores no Supabase, sem precisar de login.
- **Importar/exportar** um jogador como JSON.

## Precisão

Duas metades, com níveis de confiança diferentes — a página `/metodologia` explica em detalhe:

| Parte | Situação |
|---|---|
| Os seis números da carta | **Confirmado.** Reproduz sem desvio as cartas de Mbappé, De Bruyne, Kimmich e Haaland no FC 26, e de Messi no FIFA 20. Esses casos estão no conjunto de testes. |
| OVR por posição | **Aproximação boa.** Usa o blueprint aberto do calculador do sofifa, a única tabela literal e auditável que existe. Ela é do FIFA 18 e a EA mexe nos coeficientes entre edições — a hierarquia entre posições é confiável, o número exato pode variar um pouco. |

Dois detalhes que a maioria das calculadoras erra e este projeto acerta:

- **Reações e Compostura pesam 0%** no DRI da carta (mas contam no OVR).
- **A velocidade do goleiro é um atributo próprio**, não a média de aceleração com
  velocidade de corrida. Courtois no FIFA 23 prova: 52 na carta com 42 de aceleração e
  52 de velocidade, que dariam 47,5.

## Rodando localmente

```bash
npm install
```

Copie `.env.example` para `.env.local` e preencha com as chaves do seu projeto Supabase
(Dashboard → Project Settings → API):

```bash
cp .env.example .env.local
```

```bash
npm run dev
```

Sem as variáveis de ambiente o app ainda roda — a calculadora é pura e funciona offline.
Só o salvamento fica desabilitado.

## Testes

```bash
npm test
```

Cobrem a consistência das tabelas (toda posição soma 100%, nenhum atributo inventado) e a
validação numérica contra cartas reais do jogo. Se alguém mexer num peso por engano, quebra.

## Banco de dados

As migrations estão em `supabase/migrations`, em ordem. Para aplicar num projeto novo, rode
os arquivos na ordem pelo SQL Editor do Supabase, ou use a CLI:

```bash
supabase db push
```

### Modelo de acesso

Não há login. A tabela `players` é de **leitura pública**, e a escrita acontece apenas por
três funções `security definer`:

- `create_player(payload, edit_token)` — devolve o jogador criado
- `update_player(id, payload, edit_token)`
- `delete_player(id, edit_token)`

Quem cria um jogador recebe um token aleatório de 24 bytes, guardado no `localStorage` do
próprio navegador. O banco guarda só o SHA-256. Sem o token, ninguém edita nem apaga.

A coluna `edit_token_hash` é bloqueada por *grant* de coluna: o papel `anon` tem `SELECT`
apenas nas outras colunas. Na prática, `select=*` via API retorna **401**, e é por isso que
o cliente sempre pede a lista explícita de colunas.

> O linter do Supabase aponta três avisos de "SECURITY DEFINER executável por anon".
> São intencionais: é exatamente o desenho acima — escrita pública controlada por token.

## Publicando

### GitHub

```bash
gh repo create fc26-ovr --public --source=. --remote=origin --push
```

Se preferir sem o `gh`: crie o repositório vazio pelo site e depois

```bash
git remote add origin https://github.com/SEU-USUARIO/fc26-ovr.git
```

### Vercel

```bash
npx vercel --prod
```

No primeiro deploy o Vercel pede login e detecta o Next.js sozinho. Depois, cadastre as
duas variáveis de ambiente no painel (Settings → Environment Variables), com os mesmos
valores do `.env.local`:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Ambas são públicas por natureza (vão para o navegador) — a segurança está nas policies e
nos grants do Postgres, não no segredo da chave.

## Estrutura

```
src/
  lib/
    attributes.ts   catálogo dos 35 atributos, grupos e rótulos
    ovr.ts          o motor: pesos, fórmulas, reputação, decomposição
    ovr.test.ts     testes, incluindo validação contra cartas reais
    players.ts      serialização, CRUD no Supabase, tokens de edição
    supabase.ts     cliente (opcional — o app funciona sem ele)
    format.ts       escala de cor por rating
  components/       Calculator, PlayerCard, PositionBoard, PlayerList, PlayerReport
  app/              / · /jogadores · /jogador/[id] · /jogador/[id]/editar · /metodologia
supabase/migrations/
```

---

Projeto não oficial, sem qualquer vínculo com a EA SPORTS.
