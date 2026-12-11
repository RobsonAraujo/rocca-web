# Rocca

Landing page com lista de espera da Rocca, um agente de investimentos com IA para o mercado americano. O site é em inglês.

## Stack

- **Next.js 16** (App Router, Turbopack, Cache Components) e **React 19**
- **TypeScript** em modo strict, com `noUncheckedIndexedAccess`
- **Tailwind CSS 4** e **shadcn/ui** (base `base-nova`, com Base UI), mais **lucide-react**
- **Zod 4** para validação
- **Supabase** para persistência. Por enquanto fica **mockado em memória**.
- **Vitest 5** e **Testing Library** para testes unitários
- **ESLint**, **Prettier** (com o plugin do Tailwind), **Husky** e **lint-staged**

## Como rodar

```bash
pnpm install
cp .env.example .env.local   # sem as chaves do Supabase, usa o mock em memória
pnpm db:start                # opcional: Supabase local em Docker (veja "Banco local")
pnpm dev                     # http://localhost:3000
```

## Scripts

| Script                  | O que faz                                                                                     |
| ----------------------- | --------------------------------------------------------------------------------------------- |
| `pnpm dev`              | Servidor de desenvolvimento                                                                   |
| `pnpm build`            | Build de produção                                                                             |
| `pnpm start`            | Sobe o build de produção                                                                      |
| `pnpm lint`             | ESLint (`lint:fix` corrige)                                                                   |
| `pnpm format`           | Prettier em tudo (`format:check` só verifica)                                                 |
| `pnpm typecheck`        | Gera os tipos de rota do Next e roda `tsc`                                                    |
| `pnpm test`             | Vitest em modo watch                                                                          |
| `pnpm test:run`         | Vitest uma vez (CI)                                                                           |
| `pnpm test:coverage`    | Testes com relatório de cobertura em `coverage/`                                              |
| `pnpm test:integration` | Testes de integração contra o Supabase **local**                                              |
| `pnpm db:start`         | Sobe o Supabase local (Docker)                                                                |
| `pnpm db:stop`          | Para o Supabase local                                                                         |
| `pnpm db:migrate`       | Aplica as migrations pendentes no banco local                                                 |
| `pnpm db:reset`         | Recria o banco local: migrations + `seed.sql`                                                 |
| `pnpm db:status`        | URLs e chaves do Supabase local                                                               |
| `pnpm db:open`          | Abre o Studio e o Mailpit locais no navegador (`db:open studio` ou `db:open mail` abre só um) |
| `pnpm db:migrate:prod`  | Aplica as migrations em **prod** (só por você)                                                |

No pre-commit, o Husky roda o `lint-staged`, que aplica `eslint --fix` e `prettier --write` nos arquivos staged.

## Arquitetura

O código é organizado por feature. Cada feature guarda os próprios componentes, a regra de negócio e os testes. Os testes ficam sempre numa pasta `__tests__` ao lado do código que testam (veja [`docs/decisions/0004`](docs/decisions/0004-tests-in-tests-folders.md)).

```
src/
├─ app/                    # rotas: /, robots, sitemap
│  └─ (product)/           # route group: guarda a sessão da demo (DemoSessionProvider)
│     ├─ demo/             # demo gravável: /demo, /demo/onboarding, /demo/connect, /demo/first-look
│     └─ preview/          # /preview, /preview/portfolio, /preview/ask, /preview/learn
├─ components/
│  ├─ ui/                  # gerado pelo shadcn (não editar à mão sem motivo)
│  ├─ layout/              # logo e ano do copyright (compartilhados)
│  └─ product/             # peças de produto usadas na landing e no preview: cores de identidade, anel de progresso, linhas de ordem
├─ config/site.ts          # nome da marca, descrição, URL
├─ lib/                    # env (validada com zod), utils
└─ features/
   ├─ landing/
   │  ├─ content.ts        # TODA a copy da landing
   │  ├─ landing.tsx       # monta a página: header, sections/, footer
   │  ├─ primitives.tsx    # Container e Section (alinhamento e espaçamento)
   │  └─ sections/         # hero, notícias ao vivo, features (bento), how it works, FAQ, CTA
   ├─ demo/               # demo gravável para o YC: login, onboarding, conexão, primeira visão
   │  ├─ content.ts      # TODA a copy da demo e a persona fictícia (Maya)
   │  ├─ session.tsx     # sessão da demo (nível, contas conectadas, finished)
   │  └─ findings.ts     # os 3 achados da primeira visão, derivados da carteira simulada
   ├─ preview/            # dashboard de demonstração (dados simulados)
   │  ├─ shell.tsx       # sidebar, barra superior e aviso legal (usado pelo layout)
   │  ├─ overview.tsx    # página inicial do preview
   │  ├─ data.ts         # copy e dados simulados da página inicial
   │  ├─ demo-state.tsx  # estado simulado compartilhado: decisão da NVDA e modo de autonomia
   │  ├─ components/     # painel, gráfico SVG, navegação, chat, "em breve", banner, tour
   │  ├─ widgets/        # um arquivo por módulo da página inicial
   │  ├─ learn/          # curso a partir da carteira, a lição de Concentration e a página Learn
   │  └─ portfolio/      # página de portfolio: dados, gráficos, insights, posições
   ├─ news/              # notícias sobre o que a carteira tem (Massive, Finnhub ou simuladas)
   │  ├─ providers/      # interface + Massive, Finnhub e simulado; ordem pela env
   │  ├─ relevance.ts    # impacto na carteira, filtro de opinião, ranking (puro)
   │  ├─ get-portfolio-news.ts # busca com "use cache" e fallback
   │  └─ components/     # card, lista e "Rocca hid N opinion pieces"
   └─ waitlist/
      ├─ schema.ts         # validação (zod), compartilhada entre client e server
      ├─ service.ts        # regra de negócio, recebe o repositório por parâmetro
      ├─ actions.ts        # server action: honeypot, validação, service
      ├─ components/       # WaitlistForm (useActionState)
      └─ repository/       # interface + implementações in-memory e Supabase
```

Fluxo de um cadastro na lista:

1. O `WaitlistForm` envia o formulário para a server action `joinWaitlist`.
2. A action ignora bots pelo honeypot e valida o email com `waitlistSchema`.
3. A action chama `addToWaitlist(entry, getWaitlistRepository())`.
4. O repositório grava o email.
5. No sucesso, o formulário abre o preview do dashboard (`/preview?welcome=new`, ou `welcome=back` se o email já estava na lista).

A UI não conhece o banco, e o service não conhece o Next.js.

### Preview do dashboard

Quem entra na lista é levado na hora para `/preview`, uma versão navegável do dashboard, sem login, para ver como o produto vai ser. A ideia é que esse preview seja a recompensa da inscrição.

- A rota não tem link na landing e tem `noindex`. Ela abre para qualquer pessoa com a URL, mas não é divulgada.
- As páginas são a visão geral (`/preview`), o portfolio (`/preview/portfolio`), o chat (`/preview/ask`) e o curso (`/preview/learn`). O `app/(product)/preview/layout.tsx` mantém a sidebar e a barra superior entre elas. Rules e Settings mostram "em breve".
- Todos os dados são simulados. A visão geral usa `features/preview/data.ts`, e o portfolio usa `features/preview/portfolio/data.ts`. O total da carteira, as contas e a ordem de NVDA/VTI vêm do `content.ts` da landing, para as páginas nunca mostrarem números diferentes.
- No portfolio, as posições são guardadas por conta, e pesos, alocação e totais são calculados a partir delas. Um teste garante que cada conta soma o mesmo valor da landing.
- Cada conta tem uma corretora (`institution`) e um nível de acesso (`access`: `trade` ou `view`) em `illustrations.accounts`, porque só algumas corretoras deixam um app de terceiros operar. A Roth IRA fica na E\*TRADE (pode operar) e a Brokerage na Fidelity (só leitura). Por isso a sugestão de NVDA executa na Roth IRA. Um teste garante que a conta onde a sugestão executa tem `access: "trade"`. Os nomes são ilustrativos, e o disclaimer diz que não há afiliação.
- "Connect account" (no cabeçalho do Portfolio no desktop, e no fim de Accounts no celular) abre uma lista simulada de corretoras separadas entre "View and trade" e "View only" (`connectCopy` em `portfolio/data.ts`). Escolher uma corretora mostra o toast de "em breve".
- No celular (abaixo de 768px) o preview vira um app nativo: barra superior compacta, barra de abas embaixo (Home, Portfolio, Ask, Learn, More), detalhes em bottom sheets (Base UI Drawer) e seletor segmentado no Portfolio. O código fica em `features/preview/mobile/`. Desktop e tablet não mudam.
- As ações principais são simuladas, para o visitante sentir o produto. Cada simulação termina com a nota da waitlist (`demo.waitlistNote` em `data.ts`):
  - **Aprovar a sugestão de NVDA:** passa por "placing orders" (1,2 s) e mostra um recibo simulado. A regra dos 12% volta a ficar ok. "Not now" pula a sugestão, e "Reset demo" volta ao começo.
  - **Modo de autonomia:** os pontos do dial trocam o modo. O pill do cabeçalho, o bloco "In this mode", a nota da decisão e a linha "Mode" do mobile acompanham. O Autopilot aparece com o selo "Later" (`autonomy.later`): ele vem depois do lançamento, e só nas corretoras que permitem.
  - **Ask Rocca:** as três sugestões têm respostas prontas (`ask.answers`), e qualquer outra pergunta recebe `ask.fallback`. A resposta aparece depois de um "typing" curto, que não acontece com `prefers-reduced-motion`.
  - **Gráfico:** os ranges 1W/1M/1Y/All funcionam com séries simuladas (`portfolio.chart.series`). Todas terminam no total da landing, e um teste garante isso.
- O estado da simulação fica no `DemoStateProvider` (`demo-state.tsx`), montado pelo `PreviewShell`. Ele se mantém entre Overview e Portfolio, e recarregar a página zera a demo.
- O chat é um compositor no estilo ChatGPT: o campo cresce com o texto, Enter envia e Shift+Enter quebra a linha. As sugestões preenchem o campo.
- O que precisaria do produto real (navegar para páginas que não existem, escolher uma corretora para conectar, as lições além de Concentration, histórico, adicionar regra, anexar) continua mostrando o toast de "em breve". O Export do Portfolio e o botão de voz do chat foram tirados para a demo ter menos becos sem saída. Use `ComingSoonButton` ou `notifyComingSoon()` em `features/preview/components/coming-soon.tsx`.
- Tour guiado (`components/guided-tour.tsx`): 3 passos (decisão, autonomia, chat) na primeira visita com `?welcome=new`. O anel de destaque não bloqueia cliques, então dá para aprovar no meio do tour. Pular ou terminar fica salvo no `localStorage` (`rocca-tour-done`). Cada passo aponta para um id do desktop e um do mobile, e o tour usa o que estiver visível.
- O banner de boas-vindas lê o `?welcome=` no client, dentro de um `<Suspense>`, então a página continua estática.
- Os módulos mostram os diferenciais contra Astor e Volaren: o raciocínio com a fonte de cada passo, a escolha da conta que paga menos imposto, a trilha de aprendizado para iniciantes, o nível de autonomia com regras próprias, o placar com os erros à mostra e o dinheiro que dá para economizar.

### Demo gravável (`/demo`)

Fluxo roteirizado para gravar o vídeo de demo do YC, com dados simulados de uma investidora fictícia (Maya). Não tem link na landing e tem `noindex`. O "Try the demo" da landing continua indo direto para o `/preview`.

**A mensagem é "autonomia conquistada".** Ensinar sozinho não diferencia, porque a Volaren já tem um curso. Aqui o ensino destrava o agente: a Rocca mostra o que você realmente tem somando todas as contas e ensina o conceito com os seus números na hora da decisão. Ela confere se você entendeu e só então deixa você passar aquela regra para o Autopilot.

**Passos:**

1. **`/demo`:** login simulado ("Continue with Google" ou o e-mail já preenchido).
2. **`/demo/onboarding`:** uma pergunta, o quanto a pessoa já investiu. O nível define se a lição aparece em destaque (iniciante) ou como um link discreto (experiente). A tela também mostra o modo inicial, as regras iniciais e que o Autopilot destrava regra por regra.
3. **`/demo/connect`:**
   - A grade de corretoras de `connectCopy`.
   - Cada corretora passa pelo cartão de conexão segura, que nunca tem campo de senha (um teste garante isso).
   - As outras passam pelo mesmo fluxo: "Opening …" com loader, a escolha da conta e "Connecting your …" enquanto sincroniza. Não tem atalho para conectar todas de uma vez, porque na vida real cada conta espera.
   - "Read my accounts" mostra um checklist e avança sozinho.
4. **`/demo/first-look`:** três achados que nenhuma corretora mostra sozinha. São NVDA em 22% (18% direto + 4,1% nos fundos), US$ 912 por ano e US$ 0 contra ~US$ 765 de imposto. "See your dashboard" encerra a sessão (`finish()`).

**Sessão.** O `DemoSessionProvider` fica no layout do route group `(product)`, que envolve o `/demo` e o `/preview`. Por isso a sessão sobrevive à navegação da primeira visão para o dashboard. Recarregar volta ao padrão, como o resto da demo.

**Cuidado do Next 16.** As páginas anteriores ficam escondidas num `<Activity>` em vez de desmontadas. A tela de conexão limpa os timers e volta à lista num cleanup de `useLayoutEffect`, então o Back não lê as contas de novo.

**First run no `/preview`.** Com a sessão finalizada, o `DemoStateProvider` passa a `variant: "firstRun"`. O provider é keyed pela variante, então a chegada da demo sempre começa limpa.

- Saudação com o nome ("Good morning, Maya"), avatar e nome na sidebar, banner "You're all set, Maya. 4 accounts connected." e nenhum tour.
- O card de decisão ganha o `LessonPrompt` antes do Approve.
- O placar começa hoje: "None yet. When a call doesn't work, it shows up here."
- O Learn começa em 0/5.

**Lição (`features/preview/learn/`).** Abre num painel lateral no desktop e num sheet no celular, ambos montados uma vez pelo `LessonLayer` no shell. `openLesson()` fecha o painel ou sheet aberto antes de abrir a lição. São 5 passos:

1. A definição de Concentration e a exposição real à NVDA.
2. Um slider "what if NVDA drops", com perda de US$ 16.463 a 30% contra US$ 11.993 no limite de 12%.
3. O rebalanceamento.
4. Roth contra brokerage, com a hipótese de 15% à vista.
5. Uma checagem rápida sobre o conceito, com os números dela ("se a NVDA cair 30%, quanto cai a carteira inteira?"). Acertar marca o conceito como aprendido.

Os números vêm de `learn/math.ts`, e os testes travam os valores. A lição ensina o conceito e não fala da Rocca: o usuário já está no app, então o texto explica o investimento, não o produto.

**Autopilot por regra.** A regra dos 12% passa por quatro estados (`ruleAutopilot`, em `widgets/rule-autopilot.tsx`): `locked` (falta a lição), `needsApproval` (aprendeu, falta aprovar um trim), `ready` (aparece o switch) e `on`. O selo "Later" e "Available after launch at brokers that allow it" ficam sempre à vista. O recibo diz "You approved this knowing why" quando a aprovação veio depois da lição. Se não veio, aponta para a lição.

**No `/preview` normal** (sem sessão) nada disso muda: o placar continua com 14 sugestões e as falhas, e o Learn em 3/5. A diferença é que as entradas de lição abrem a lição de verdade e o Learn virou página.

**Página Learn (`/preview/learn`).** É o destaque do produto: um curso montado a partir da carteira, no formato de caminho do Duolingo.

- **Hero "Built from your portfolio":** o título usa o nome da pessoa ("Maya's course"), e abaixo vem o caminho em números (4 contas lidas → 12 posições → 5 lições). O nível fica num painel à direita, separado por uma linha fina. O visual é plano, como o resto do dashboard: card branco com borda, cores sólidas e nenhum degradê, mancha desfocada ou ícone de brilho, porque essas coisas dão cara de "app de IA".
- **Caminho:** duas unidades com banner colorido ("What you really own" e "What it costs you"). As lições alternam entre esquerda e direita, como botões redondos com "relevo". A próxima lição tem o balão "Start" flutuando, as aprendidas têm check e as outras, cadeado.
- **Conexões com a carteira (`learn/portfolio-link.tsx`):** do tablet para cima, cada lição tem ao lado um cartão "From your portfolio" ligado a ela por um fio tracejado. O cartão mostra os dados reais que deram origem à lição, todos derivados da carteira simulada:
  - NVDA em cada conta e dentro dos fundos;
  - a mistura contra as metas;
  - os dois fundos de 0,85%;
  - as posições no prejuízo;
  - o que tem dentro da Roth.

  A próxima lição diz "Up next", e as concluídas dizem "Understood". No celular, o cartão vira um chip curto embaixo da lição ("NVDA · 22% of your money").

- **Cartão da lição:** clicar numa lição abre um popover com o título, a origem na carteira, o que ela destrava e "Start lesson". Só Concentration abre a lição; as outras mostram "em breve".
- **Nível e XP (no hero):** 20 XP por lição e quatro níveis com nomes sobre entender o próprio dinheiro: Curious (0), Informed (40), Confident (80), In control (100, o curso inteiro). Uma escada com os quatro níveis mostra os já passados cheios e o atual enchendo com o XP.
- **Streak:**
  - A semana, de segunda a domingo, com chamas e a meta do dia ("Today's goal: 1 lesson"). Hoje é o domingo.
  - O preview normal chega com 6 dias e vai para 7 com uma lição.
  - O first run começa em 0 e vai para 1.
  - O card de Learn da visão geral também mostra o streak.
- **Conquistas (8, em `learn/achievements.ts`):** Full picture, First lesson, Knows why (aprovou depois da lição), Rule earned (destravou o Autopilot), Owns it e Costs in check (os troféus de cada unidade, que também aparecem no fim de cada unidade do caminho), On a roll (7 dias) e In control (o curso inteiro). No fim da demo, 4 de 8 ficam acesas.
- **Comemoração na lição:** ao acertar a checagem, confete (posições fixas, então toda tomada sai igual), "+20 XP" e o streak. Com `prefers-reduced-motion`, sem confete. As animações (`float`, `burst`, `pop`) estão no `@theme` do `globals.css`.
- **Lateral:** streak, conquistas, progresso (barra em 5 segmentos, minutos que faltam) e "What learning unlocks". Nas recompensas, o prêmio é o que o agente passa a poder fazer, não pontos. A regra dos 12% segue o estado real do Autopilot (falta aprender, falta aprovar, pronto, ligado).
- **Dados:** unidades, ícones e origem de cada lição ficam em `learn/data.ts`. Progresso, minutos, streak, XP e níveis (simulados) ficam em `learn/progress.ts`. O card de Learn da landing também diz 3 de 5.
- **Gamificação só no aprendizado:** XP, streak e conquistas premiam entender e decidir com informação, nunca operar. Nada disso aparece nas ordens, que continuam sóbrias. Reguladores olham com desconfiança para gamificação em operações.

**Para gravar:**

1. Rode `pnpm build && pnpm start` (não `pnpm dev`, que mostra o badge do overlay e compila cada rota no primeiro acesso).
2. Abra uma aba nova em `/demo`, com a janela em 1440×900 ou maior.
3. Siga o roteiro sem recarregar. Para refazer uma tomada, abra uma aba nova, ou comece de `/demo/first-look`, que funciona aberto direto.

### Notícias

O card "News about what you own" mostra manchetes sobre as ações que a carteira simulada tem, direto ou via fundos (NVDA, AAPL, MSFT, AMZN, GOOGL, os mesmos do card "What you really own").

- **Provedores:** `getNewsProviders()` (`features/news/providers/`) devolve as fontes em ordem:
  1. Massive (ex-Polygon), quando `MASSIVE_API_KEY` existe. É a principal e traz a foto real da matéria.
  2. Finnhub, quando `FINNHUB_API_KEY` existe. É a reserva.
  3. Manchetes simuladas, sem fonte real e sem link. Ficam sempre por último.

  Se uma fonte falhar (limite, rede, resposta inesperada), o card tenta a próxima e o erro vai para o log. A página nunca quebra.

- **Impacto:** cada manchete mostra quanto da carteira ela toca, por exemplo "NVDA · 22.1% of your money", ou "AMZN · 2.1% via your funds" quando a ação só está dentro dos fundos.
- **Ruído:** opinião e clickbait ("stocks to buy", "should you buy", "unstoppable"…) ficam escondidos. O card mostra quantos foram escondidos ("Rocca hid N opinion pieces") e um botão para ver. As regras ficam em `isOpinion`, em `relevance.ts`, e foram calibradas com o feed real.
- **Ticker certo:** os feeds marcam matérias de forma solta (uma matéria sobre a CrowdStrike pode vir na busca por NVDA). Por isso, um ticker só conta se a manchete ou o resumo citar a empresa (`mentions`). Press releases (GlobeNewswire, PR Newswire, Business Wire…) só contam quando são da própria empresa, ou seja, quando a manchete começa com o nome dela: "NVIDIA Announces…" entra, "Pixalate Launches… on Amazon Web Services" não. No topo do card entram no máximo 2 notícias por ação e 2 por publisher.
- **Layout editorial**, no padrão dos portais (FT, Robinhood, Yahoo Finance):
  - **Hierarquia pela tipografia:** a notícia principal, com foto, abre com manchete grande e resumo. As demais ficam numa coluna separada por linhas finas, com miniatura à direita quando há foto.
  - **Linha de cima (kicker):** as empresas citadas (no máximo 2, depois "+1") e, no preview, quanto da carteira a notícia toca ("23.9% of your portfolio").
  - **Meta:** uma linha só, "fonte · 2h ago". O tempo relativo é calculado no navegador (`NewsTime`); o servidor mostra a hora exata, que fica como tooltip.
  - **Sem enfeite:** sem chips, pills nem setas. O cabeçalho tem só o título e "● Live".
- **Imagens:** a Massive manda a foto real da matéria. Logos (por exemplo o do Yahoo Finance que a Finnhub manda, ou anexos de press release) e imagens repetidas em várias matérias são descartados. Sem foto, ou se ela falhar, a notícia aparece só como texto, sem bloco no lugar. As imagens usam `<img>` comum, e não `next/image`, porque vêm do domínio de cada publisher.
- **Cache:** `getPortfolioNews()` usa `"use cache"` com revalidação a cada 10 min, ou seja, 5 chamadas (uma por ação) a cada ciclo. O plano grátis da Massive limita a cerca de 5 chamadas por minuto e atualiza as notícias de hora em hora. O cache é por instância. Se o tráfego crescer, avalie `"use cache: remote"`.
- **Onde entra:**
  - **Landing (`/`):** numa seção própria logo depois do hero ("We're watching what's happening around the world"), com um link para a waitlist. O `app/page.tsx` passa o card como slot para a `Landing`, com `audience="public"`. Ninguém conectou conta na landing, então o card mostra só o ticker de cada empresa e nunca fala em "your money" nem na carteira simulada.
  - **Preview:** em destaque, logo depois de "Needs your OK". No desktop é a segunda zona do Overview; no celular fica logo abaixo do card de decisão. O `app/preview/page.tsx` passa o card como slot para o `OverviewScreen`, um para o desktop e outro para o celular, com ids diferentes.
  - Landing, Overview, Home e os testes delas não buscam nada. Todas as páginas compartilham o mesmo cache.
- **Licença:** os planos individuais da Massive são para uso "personal, non-commercial"; mostrar para usuários exige o plano Business. Os planos grátis da Finnhub são "strictly for personal use", e redistribuir exige aprovação por escrito. Para o site público, contrate um plano ou consiga aprovação por escrito.

### Cores e tema

A landing tem só um tema, claro. Os tokens ficam em `:root` (`globals.css`): fundo papel quente, texto e botões em tinta, e o verde esmeralda (`--brand`) usado com moderação como destaque. As sombras `shadow-soft` e `shadow-float` também são definidas lá.

A landing e o preview do dashboard usam mais três cores de destaque, também como tokens, para cada ideia ter uma identidade visual. Todas passam o contraste 4,5:1 sobre branco e sobre o próprio fundo tingido. Use as classes `bg-*`, `text-*` e `ring-*` delas, ou o mapa `toneClasses` em `components/product/tone.tsx`:

- `attention` (âmbar): algo precisa da sua ação, como a sugestão pendente e a regra estourada.
- `control` (violeta): autonomia e regras, ou seja, quanto a Rocca faz por você.
- `learn` (azul): lições e explicações em inglês simples.

O `@custom-variant dark` continua no `globals.css` de propósito. Ele mantém inativas as classes `dark:` dos componentes do shadcn. Sem ele, o Tailwind seguiria o modo escuro do sistema operacional e aplicaria estilos escuros na página clara.

### Mock e Supabase

`getWaitlistRepository()` escolhe o backend pelas variáveis de ambiente:

- **Sem `NEXT_PUBLIC_SUPABASE_URL` e `SUPABASE_SECRET_KEY`:** usa o `InMemoryWaitlistRepository`. Os dados vivem na memória do processo e somem ao reiniciar. Um aviso aparece no log do servidor.
- **Com as duas:** usa o `SupabaseWaitlistRepository`.
- **Com só uma delas**, ou com uma publishable key no lugar da secret: o servidor recusa a configuração com um erro claro ([`src/lib/env.ts`](src/lib/env.ts)), em vez de cair no mock calado.

Local e Vercel usam **os mesmos nomes de variável**; só os valores mudam. Em desenvolvimento, o `.env.local` aponta para o **Supabase local** (veja abaixo). As credenciais de produção ficam só na Vercel, nunca em arquivo local.

A tabela tem RLS ligado e nenhuma policy pública, e a migration `0002` ainda revoga os privilégios de `anon` e `authenticated`. Só o servidor, com a secret key (`sb_secret_…`, a antiga service role key), consegue ler e escrever. Emails duplicados são barrados por um índice único em `lower(email)`.

A publishable key (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) não grava na waitlist: a tabela a barra de propósito, e os testes de integração conferem isso. Ela é a chave do login (veja abaixo), sempre usada no servidor junto com os cookies do usuário. A `SUPABASE_SECRET_KEY` **nunca** leva o prefixo `NEXT_PUBLIC_`, porque esse prefixo manda o valor para o bundle do browser.

### Banco local

Regra: **tudo roda e é testado localmente primeiro.** O único caminho até produção é o `pnpm db:migrate:prod`, rodado por uma pessoa (veja abaixo). O [`.claude/settings.json`](.claude/settings.json) proíbe agentes de rodar `supabase link`, `db push`, `--linked`, `--db-url` e esse script.

Pré-requisitos: Docker rodando e o [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started).

```bash
pnpm db:start           # 1ª vez baixa as imagens; aplica migrations e seed
pnpm db:status          # copie a URL e as chaves para o .env.local
pnpm test:integration   # tabela real, índice único, RLS barrando a chave pública
pnpm dev
```

- As portas ficam na faixa **5442x** (API `54421`, banco `54422`, Studio `54423`), para rodar ao lado de outros projetos Supabase locais, que usam 5432x.
- `.env.local` usa `NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54421`, a `SECRET_KEY` local em `SUPABASE_SECRET_KEY` e a `PUBLISHABLE_KEY` local em `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. São as chaves demo fixas do CLI, sem valor fora da sua máquina.
- Os testes de integração **recusam rodar** se `NEXT_PUBLIC_SUPABASE_URL` não for `127.0.0.1`/`localhost`, e apagam as linhas que criaram.
- `supabase/seed.sql` cria só dados fictícios, nunca dados reais. Hoje é uma conta já confirmada, **`dev@rocca.local` / `password123`**, que volta a cada `pnpm db:reset`, então ninguém precisa se cadastrar de novo. O seed não roda em produção: o `pnpm db:migrate:prod` faz `db push` sem `--include-seed`.

Aplicar migrations no banco local:

- `pnpm db:migrate`: aplica **só as pendentes** e mantém os dados. Use depois de um `git pull` que trouxe migration nova.
- `pnpm db:reset`: **apaga** o banco local e reaplica todas as migrations + `seed.sql`. Use para validar o schema do zero (o deploy de prod sempre roda este antes).

Nova mudança de schema:

1. `supabase migration new <nome>` e escreva o SQL.
2. `pnpm db:migrate` para aplicar e testar no app (`pnpm dev`).
3. `pnpm db:reset`, depois `pnpm test:integration` e `pnpm test:run`, para garantir que tudo sobe do zero.
4. Commit da migration. O deploy em prod é o passo seguinte, abaixo.

### Login (Supabase Auth)

E-mail + senha e Google. A decisão e as alternativas descartadas estão em [`docs/decisions/0001-auth-with-supabase.md`](docs/decisions/0001-auth-with-supabase.md).

| Rota                                  | O que é                                                      |
| ------------------------------------- | ------------------------------------------------------------ |
| `/sign-in`, `/sign-up`                | Entrar e criar conta (formulário + Google)                   |
| `/forgot-password`, `/reset-password` | Pedir o link de reset e escolher a nova senha                |
| `/auth/confirm`                       | Para onde apontam os links dos e-mails (confirmação e reset) |
| `/auth/callback`                      | Para onde o Google devolve o usuário                         |
| `/dashboard`                          | Área logada. Sem sessão, vai para `/sign-in?next=…`          |

Como funciona:

- **Tudo no servidor.** Server Actions chamam o Supabase Auth com a publishable key e os cookies do visitante. Não existe cliente Supabase no browser, então os cookies de sessão são `httpOnly`.
- **`src/proxy.ts`** renova a sessão e faz redirects otimistas. Não é autorização: cada página e action confere a sessão por `lib/auth/session.ts`.
- **`public.profiles`** guarda o nome. Um trigger cria a linha no cadastro, cada usuário lê só a própria (RLS) e ninguém escreve pela API.
- **Sem enumeração de contas:** cadastro com e-mail existente, "esqueci a senha" e login errado respondem igual para quem tem e quem não tem conta.
- **Trocar a senha sem a atual** só vale numa sessão aberta pelo link do e-mail nos últimos 15 minutos.

Testar local (com `pnpm db:start` e `pnpm dev` rodando):

Para só entrar no app, use a conta do seed (`dev@rocca.local` / `password123`) em `/sign-in`. Para testar o cadastro e os emails:

1. Abra http://localhost:3000/sign-up e crie uma conta.
2. Abra o Mailpit em http://127.0.0.1:54424 e clique em "Confirm my email". Você cai no `/dashboard` com o seu nome.
3. Saia, entre de novo em `/sign-in` e teste o `/forgot-password` (o e-mail de reset também chega no Mailpit).
4. O Studio (http://127.0.0.1:54423) mostra os usuários em **Authentication → Users** e o perfil em **Table Editor → profiles**.

Google local:

1. No Google Cloud Console, em **APIs & Services → Credentials**, crie um **OAuth client ID** do tipo _Web application_ com o redirect URI `http://127.0.0.1:54421/auth/v1/callback`.
2. Exporte as credenciais no shell e reinicie o Supabase local:
   ```bash
   export SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID=…
   export SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET=…
   pnpm db:stop && pnpm db:start
   ```
   Sem elas o Supabase sobe normalmente; só o botão do Google não funciona.

Configuração do Supabase de **produção** (feita pelo dono do projeto, no dashboard):

- **Authentication → URL Configuration:** Site URL = `https://www.roccainvest.com`; Redirect URLs = `https://www.roccainvest.com/auth/**`.
- **Sign In / Providers → Email:** "Confirm email" ligado, senha mínima de 8 caracteres, "Secure password change" ligado. **"Allow new users to sign up" desligado até o lançamento.**
- **Google:** client ID e secret de um OAuth client com o redirect URI `https://aygzutbnbsevguzqqjth.supabase.co/auth/v1/callback`.
- **Emails:** SMTP do Resend e templates, veja [E-mails (Resend)](#e-mails-resend) abaixo.
- **Schema antes do app:** aplique a migration `0003_create_profiles.sql` com `pnpm db:migrate:prod` antes do deploy.

Antes de abrir o cadastro ao público: SMTP do Resend configurado (o padrão do Supabase manda só ~2 e-mails/hora), CAPTCHA ligado (veja abaixo), rate limit próprio, headers de segurança e links de Termos e Privacidade.

### CAPTCHA (Cloudflare Turnstile)

Login, cadastro e "esqueci a senha" mostram o Turnstile quando `TURNSTILE_SITE_KEY` está definida. Quem confere o token é o **Supabase Auth**, então a proteção vale também para quem chama a API pública de auth sem passar pelo app. O login com Google não usa CAPTCHA. Na maioria das vezes o widget fica invisível; ele só aparece quando a Cloudflare precisa de um clique.

Ligar em produção (nesta ordem, senão os logins falham enquanto o site não manda o token):

1. **Cloudflare → Turnstile → Add widget:** nome `Rocca`, hostnames `www.roccainvest.com` e `roccainvest.com`, modo **Managed**. Guarde a **Site Key** e a **Secret Key**.
2. **Vercel → Environment Variables (Production):** `TURNSTILE_SITE_KEY` = a Site Key. Faça o redeploy e confira que o widget carrega em `/sign-in`.
3. **Supabase → Authentication → Attack Protection:** ligue **Enable CAPTCHA protection**, escolha **Turnstile** e cole a **Secret Key**.
4. Teste o login. Se aparecer "We couldn't verify you're human", o passo 2 ou 3 não bateu (chave errada ou deploy antigo).

Localmente o CAPTCHA fica desligado (`[auth.captcha]` no `supabase/config.toml`), para os testes não dependerem da Cloudflare. Para experimentar: `enabled = true` ali, `export SUPABASE_AUTH_CAPTCHA_SECRET=1x0000000000000000000000000000000AA` e `TURNSTILE_SITE_KEY=1x00000000000000000000AA` no `.env.local` (são as chaves de teste da Cloudflare, que sempre aprovam), depois reinicie o Supabase e o `pnpm dev`.

Quando os headers de segurança (CSP) entrarem, liberem `https://challenges.cloudflare.com` em `script-src` e `frame-src`.

### E-mails (Resend)

Os e-mails de login (confirmação, reset de senha e aviso de senha alterada) são enviados **pelo Supabase Auth**, não pelo app. Em produção, o Supabase envia pelo Resend via SMTP. Por isso o app **não precisa de variável de ambiente** para eles: a chave do Resend fica guardada no Supabase. Localmente, tudo cai no Mailpit (http://127.0.0.1:54424), com o remetente "Rocca".

Configurar produção (feito pelo dono do projeto):

1. **Resend → Domains:** adicione `roccainvest.com` e crie no DNS os registros que o Resend mostrar (SPF e DKIM). Espere o status "Verified". Vale adicionar também um registro DMARC.
2. **Resend → API Keys:** crie uma chave com permissão **Sending access**, restrita a esse domínio (sugestão de nome: `supabase-auth-smtp`).
3. **Supabase → Authentication → Emails → SMTP Settings:** ligue o SMTP próprio com:
   - Sender email: `no-reply@roccainvest.com` e Sender name: `Rocca`
   - Host `smtp.resend.com`, porta `465` (se não funcionar, `587`), usuário `resend` e, como senha, a API key do passo 2.

   A integração com o Supabase do próprio Resend faz esse passo automaticamente.

4. **Supabase → Authentication → Rate Limits:** aumente "Emails per hour" (o padrão com SMTP próprio é 30).
5. **Supabase → Authentication → Emails → Templates:**
   - "Confirm signup": assunto `Confirm your Rocca account`, conteúdo de `supabase/templates/confirmation.html`
   - "Reset password": assunto `Reset your Rocca password`, conteúdo de `recovery.html`
   - "Password changed" (em notificações; ligue-a): assunto `Your Rocca password was changed`, conteúdo de `password-changed.html`
6. **Teste:** em Authentication → Users, use "Send password recovery" numa conta sua (o cadastro em produção fica fechado até o lançamento) e confira a caixa de entrada.

Como os templates são feitos:

- Todos usam o mesmo layout, [`src/lib/email/layout.ts`](src/lib/email/layout.ts): logo, cartão, botão na cor da marca e a assinatura dos fundadores com foto. As cores ficam em [`src/lib/email/theme.ts`](src/lib/email/theme.ts) (em hex, porque e-mail não entende os tokens; um teste confere que batem com o `globals.css`).
- **Não edite os `.html` à mão.** Mude os textos em `src/features/auth/emails/content.ts` (ou o layout) e regenere com `pnpm exec vitest run src/features/auth/emails -u`. Os testes falham se o HTML commitado estiver desatualizado.
- As imagens vêm de `{{ .SiteURL }}` (o Site URL do Supabase), então em produção são servidas pelo domínio de produção: `public/brand/rocca-mark.png` e `public/founders/*-email.jpg` (recortes de 192px das fotos originais, que ficam ao lado).
- Por segurança, nenhum template usa dados digitados pelo usuário (como o nome do cadastro): eles poderiam injetar links num e-mail com a nossa marca.

E-mail de boas-vindas (waitlist):

- [`src/features/waitlist/emails/welcome.html`](src/features/waitlist/emails/welcome.html) está pronto para colar num **Broadcast** do Resend (o Resend preenche o link de descadastro, `{{{RESEND_UNSUBSCRIBE_URL}}}`). Assunto: `Welcome to Rocca`.
- Links e imagens usam `https://www.roccainvest.com` (`PRODUCTION_SITE_URL` em `welcome.test.ts`). Se o domínio mudar, troque ali e regenere com `pnpm exec vitest run src/features/waitlist/emails -u`.
- É e-mail de marketing: o link de descadastro já está nele, e, dependendo do país, a lei pede também um endereço físico no rodapé. Isso é texto legal, para decidir antes do primeiro envio.
- Quando o app passar a mandar esse e-mail sozinho (ao entrar na waitlist), aí sim entra uma variável `RESEND_API_KEY` no servidor.

### Conexão com corretoras (SnapTrade)

Conexão **só leitura** pelo SnapTrade (Commercial API key). A decisão está em [`docs/decisions/0002-brokerage-connections-with-snaptrade.md`](docs/decisions/0002-brokerage-connections-with-snaptrade.md) e as regras dos termos deles, em [`docs/snaptrade-rules.md`](docs/snaptrade-rules.md): leia antes de mexer nesse código.

| Rota                             | O que é                                                                                     |
| -------------------------------- | ------------------------------------------------------------------------------------------- |
| `/dashboard/brokerages/connect`  | Explica a conexão e pede o aceite dos termos do SnapTrade (checkbox + "Agree and Continue") |
| `/dashboard/brokerages/callback` | Para onde o portal do SnapTrade devolve o usuário; segue para `/dashboard?brokerage=…`      |
| `/dashboard`                     | O portfólio: total, corretoras, contas e posições, lidos ao vivo                            |
| `/dashboard/brokerages/status`   | A dashboard consulta enquanto espera o SnapTrade (só lê o nosso banco)                      |
| `/api/webhooks/snaptrade`        | Pública: o SnapTrade manda os webhooks aqui (assinatura conferida)                          |

Como funciona:

- **Nada do portfólio fica no nosso banco.** Os termos do SnapTrade proíbem guardar preços e valor de mercado, então o portfólio é lido ao vivo a cada visita, sem cache.
- **Webhooks mantêm a tela atualizada** ([ADR 0003](docs/decisions/0003-snaptrade-webhooks.md)). O SnapTrade avisa `/api/webhooks/snaptrade` quando uma conexão é criada, sincronizada, quebrada ou apagada. Guardamos só o tipo, ids e a hora em `brokerage_webhook_events` (7 dias). Enquanto algo está pendente, a dashboard consulta `/dashboard/brokerages/status` a cada 3s e se atualiza sozinha quando chega um evento.
- **Duas tabelas, só para o servidor** (secret key; RLS ligado, nada para `anon`/`authenticated`): `brokerage_credentials` guarda o id do usuário no SnapTrade e o segredo dele **criptografado** (AES-256-GCM, chave em `BROKERAGE_CREDENTIALS_KEY`); `brokerage_consents` guarda cada aceite dos termos e não pode ser editada nem apagada pelo app.
- **Cliente próprio, sem SDK** (`features/brokerage/providers/snaptrade/`): requisições assinadas com HMAC, toda resposta validada com Zod. O segredo do usuário vai na URL das requisições, então **URLs nunca vão para o log**.
- **Limite do SnapTrade:** 250 requisições por minuto somando todos os usuários. Cada visita à dashboard faz 2 + 2 por conta.

Testar local (com `pnpm db:start` e `pnpm dev` rodando):

1. No [dashboard do SnapTrade](https://dashboard.snaptrade.com), crie uma chave de **teste** (grátis, com a corretora simulada SANDBOX e até 5 conexões reais).
2. No `.env.local`, preencha `SNAPTRADE_CLIENT_ID`, `SNAPTRADE_CONSUMER_KEY` e `BROKERAGE_CREDENTIALS_KEY` (gere com `openssl rand -base64 32`; essa chave é nossa, não vem do SnapTrade). Reinicie o `pnpm dev`.
3. Entre no app, clique em **Connect a brokerage**, aceite os termos e escolha **SANDBOX** no portal. Na volta, a dashboard mostra as contas.
4. Para ver as tabelas: `pnpm db:open studio`.

O `pnpm db:reset` apaga a credencial do SnapTrade aqui, mas o usuário continua existindo lá. Cada reset deixa um usuário órfão, que pode continuar ocupando uma das 5 conexões reais da chave de teste. Se bater no limite, apague as conexões antigas no dashboard do SnapTrade.

Webhooks local (**opcional**):

- **No dia a dia, não precisa.** Sem webhook, conectar, desconectar e ver o portfólio funcionam igual. A diferença é que, depois do portal ou de um disconnect, a tela só se atualiza nas tentativas automáticas (20s e 60s) ou no botão "Refresh", que aparece aos 2 minutos.
- **Quando vale a pena:**
  - ao mexer no código do webhook (rota, assinatura, tipos de evento): os testes usam payloads no formato da doc, e só um webhook real prova que a assinatura bate. Faça isso pelo menos uma vez antes de produção;
  - para ver o fluxo completo, com a tela se atualizando sozinha.
- **Cuidado depois que produção estiver no ar:** se o dashboard do SnapTrade tiver uma URL de webhook só para as duas chaves (teste e produção), não troque essa URL pelo túnel, porque produção para de receber eventos. Nesse caso, teste com webhook real usando uma conta ou chave separada no SnapTrade.

Para ligar:

1. Instale o túnel: `brew install cloudflared`.
2. Com o `pnpm dev` rodando, abra outro terminal: `cloudflared tunnel --url http://localhost:3000`. Ele mostra uma URL `https://….trycloudflare.com`.
3. No dashboard do SnapTrade, com a chave de **teste**, aba **Webhooks**, cadastre `https://….trycloudflare.com/api/webhooks/snaptrade`. A URL muda a cada vez que o túnel reinicia: atualize lá quando isso acontecer.

Webhooks em produção (uma vez, antes de abrir as conexões):

1. **Schema antes, app depois.** Rode `pnpm db:migrate:prod` para criar `brokerage_webhook_events`. Sem a tabela, o webhook responde 500 e o SnapTrade fica tentando de novo.
2. **Chaves de produção na Vercel (Production):** `SNAPTRADE_CLIENT_ID` e `SNAPTRADE_CONSUMER_KEY` da chave de **produção** do SnapTrade, e um `BROKERAGE_CREDENTIALS_KEY` **novo** (`openssl rand -base64 32`), diferente do local. Faça o redeploy.
   - A assinatura do webhook usa a `consumerKey`. Se a Vercel estiver com a chave de teste e o SnapTrade mandar eventos da de produção (ou o contrário), todos voltam 401.
   - Guarde o `BROKERAGE_CREDENTIALS_KEY` num cofre. Sem ele, os segredos guardados não abrem mais e todos os usuários precisam reconectar.
3. **No dashboard do SnapTrade**, com a chave de produção selecionada, aba **Webhooks**: cadastre `https://www.roccainvest.com/api/webhooks/snaptrade`.
   - Use o endereço exato, com `www`. Se o domínio sem `www` redirecionar, o POST do SnapTrade pode não seguir o redirect.
   - Não use a URL de um Preview da Vercel: a Deployment Protection barra o SnapTrade antes de chegar no app.
   - A doc do SnapTrade não diz se cada chave tem a própria URL de webhook. Se o dashboard tiver uma URL só para as duas, ela fica na de produção, e o teste local fica sem webhook (a tela usa os refreshes automáticos).
4. **Conferir:**
   - `curl -i -X POST https://www.roccainvest.com/api/webhooks/snaptrade -d '{}'` deve voltar **401** (sem assinatura). Se voltar 503, faltam as variáveis do SnapTrade; se for 307/308 ou uma página de login, a URL ou o proxy estão errados.
   - Conecte uma conta em produção e veja a tela se atualizar sozinha. Nos logs da Vercel não pode aparecer `[brokerage] Rejected a webhook with a bad signature`.
   - No Supabase de prod, Table Editor → `brokerage_webhook_events`: devem aparecer linhas novas, só com tipo, ids e horários.

Apagar a conta de um usuário: apague o usuário no SnapTrade **antes** de apagar no Supabase (ver o runbook em [`docs/snaptrade-rules.md`](docs/snaptrade-rules.md)).

### Uso de IA por usuário

Cada resposta de IA (Ask Rocca e "Rocca's take") grava, depois de responder, os tokens que usou em `ai_token_usage`: um registro por usuário, dia (UTC), provedor e modelo. São só contagens, nunca o conteúdo. A tabela fica fechada para a API; leia no SQL editor do Supabase:

```sql
select user_id, date_trunc('month', day)::date as month, provider, model,
       sum(answers) as answers, sum(input_tokens) as input, sum(output_tokens) as output
from public.ai_token_usage
group by 1, 2, 3, 4
order by month desc, input + output desc;
```

Para o total por usuário, tire `provider` e `model` do `group by`. Para o custo, multiplique os tokens de cada modelo pelo preço dele. O limite por usuário hoje é de 50 pedidos por dia (`ai_usage`); ainda não há limite de tokens por mês ([ADR 0007](docs/decisions/0007-portfolio-engine.md)).

### Deploy do schema em produção

**Feito por uma pessoa, depois de validar localmente.** Pré-requisito: `supabase login` com a conta dona do projeto de prod.

```bash
pnpm db:migrate:prod
```

O script ([`scripts/migrate-prod.sh`](scripts/migrate-prod.sh)) faz, em ordem:

1. Exige um terminal interativo. Em CI, script ou agente, ele para na hora.
2. Lê `SUPABASE_PROD_PROJECT_REF` do `.env.local`. O ref não é segredo, e o app nunca lê essa variável.
3. Roda `pnpm db:reset` e `pnpm test:integration` localmente. Se algo falhar, para antes de tocar em prod.
4. Busca a senha do banco de prod, nesta ordem: `SUPABASE_DB_PASSWORD` no shell, o Keychain do macOS (veja abaixo) ou o prompt. A senha nunca vai para arquivo nem para a linha de comando.
5. Faz o `supabase link` e mostra o `db push --dry-run`. Se não houver nada pendente, encerra.
6. Pede que você digite `yes`, e só então roda o `supabase db push`.
7. Ao sair, por qualquer motivo (sucesso, erro ou Ctrl+C), roda `supabase unlink`. Assim nenhum comando `supabase` posterior cai em prod por engano.

### Senha de prod no Keychain (opcional)

Para não digitar a senha toda vez, salve-a **uma vez** no Keychain do macOS. A conta do item é o project ref:

```bash
# Salvar. O -w no fim faz o comando pedir a senha, que assim não fica no histórico do shell.
security add-generic-password -s rocca-supabase-prod -a aygzutbnbsevguzqqjth -T "" -w

# Trocar (depois de resetar a senha no dashboard): o mesmo comando com -U.
security add-generic-password -U -s rocca-supabase-prod -a aygzutbnbsevguzqqjth -T "" -w

# Remover.
security delete-generic-password -s rocca-supabase-prod -a aygzutbnbsevguzqqjth
```

> [!WARNING]
> Por causa do `-T ""`, o macOS mostra um diálogo pedindo permissão **toda vez** que algo tenta ler a senha.
>
> - O campo do diálogo pede a **senha de login do Mac**, a que protege o Keychain. **Não** é a senha do banco do Supabase. Se a janela só treme, a senha está errada. Se nem a do Mac funcionar, o Keychain pode ter ficado com a senha antiga do Mac: teste a anterior.
> - Depois de digitar, clique em **"Permitir"**, nunca em **"Sempre permitir"**. Com "Sempre permitir", qualquer processo (um agente de IA incluso) passa a ler a senha de prod sem aviso.
> - Se você clicar em **"Negar"**, ou se o item não existir, o script pede a senha do banco no terminal e segue normalmente.

- Se o projeto de prod mudar, o ref muda e o item antigo deixa de ser usado. Salve um novo e apague o antigo.
- **Não use um `.env` para a senha.** Ela é de superusuário (`postgres`), e em texto puro fica legível por qualquer ferramenta com acesso ao repo, que poderia conectar direto via `psql`. Além disso, o Next carrega sozinho o `.env.local` e o `.env.production.local`: com dados de prod num deles, `pnpm dev` ou `pnpm start` na sua máquina passariam a falar com produção.

### Produção (Vercel)

O app em produção lê as credenciais só das Environment Variables da Vercel. Projeto de prod: `aygzutbnbsevguzqqjth`.

| Variável                               | Production                                                        | Preview             |
| -------------------------------------- | ----------------------------------------------------------------- | ------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | `https://aygzutbnbsevguzqqjth.supabase.co`                        | vazio (usa o mock)  |
| `SUPABASE_SECRET_KEY`                  | secret key `sb_secret_…` do projeto                               | vazio (usa o mock)  |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | publishable key `sb_publishable_…`                                | vazio               |
| `NEXT_PUBLIC_SITE_URL`                 | `https://www.roccainvest.com` (o build de produção falha sem ele) | URL do preview      |
| `TURNSTILE_SITE_KEY`                   | Site Key do Turnstile                                             | vazio (sem CAPTCHA) |
| `MASSIVE_API_KEY`                      | chave da Massive (notícias ao vivo)                               | opcional            |
| `FINNHUB_API_KEY`                      | chave da Finnhub (reserva das notícias)                           | opcional            |
| `SNAPTRADE_CLIENT_ID`                  | client id da chave de **produção** do SnapTrade                   | vazio               |
| `SNAPTRADE_CONSUMER_KEY`               | consumer key da chave de produção (também assina os webhooks)     | vazio               |
| `BROKERAGE_CREDENTIALS_KEY`            | `openssl rand -base64 32`, diferente da local; guarde num cofre   | vazio               |

- As duas chaves ficam em Supabase → Project Settings → API Keys. Sem a **secret**, o app não grava: a publishable é barrada pela tabela.
- Preview sem `NEXT_PUBLIC_SUPABASE_URL` e `SUPABASE_SECRET_KEY` usa o mock em memória, para que deploys de PR não gravem inscrições de teste em prod. Sem Supabase, o login não funciona no Preview: o proxy trata todo mundo como deslogado.
- Variáveis `NEXT_PUBLIC_*` são embutidas no build. Depois de mudar qualquer variável na Vercel, faça um redeploy.
- Primeiro deploy de um projeto novo: **schema antes, app depois**. Rode o `pnpm db:migrate:prod`, depois configure as variáveis e faça o redeploy. Na ordem inversa, o app tenta gravar numa tabela que ainda não existe.

### Cache Components

O `cacheComponents` está ligado no `next.config.ts`, então a página é pré-renderizada de forma estática. Algumas regras:

- Valores não determinísticos lidos durante o render, como `new Date()` e `Math.random()`, precisam de `"use cache"` ou de `connection()` com `<Suspense>`. O ano do footer é um exemplo.
- Evite ler `searchParams` no servidor para não deixar a página dinâmica. O `utm_source` é lido no client pelo `WaitlistForm`.

Antes de usar uma API nova do Next, consulte a documentação local em `node_modules/next/dist/docs/` (veja o `AGENTS.md`).

## Testes

Os testes ficam ao lado do código (`*.test.ts(x)`). Unit tests não cobrem Server Components `async`: a lógica deles fica em funções puras, que são testadas diretamente.

Os testes de integração (`pnpm test:integration`) também cobrem o login de ponta a ponta no Supabase local: cadastro, e-mail no Mailpit, confirmação, reset de senha, RLS e permissões. Os helpers compartilhados ficam em `test/integration/` (importados como `@test/*`).

O pacote `server-only` é trocado por um stub no Vitest (veja o `vitest.config.mts`).

## Pendências conhecidas

- O texto legal do footer ("not a registered investment adviser" e o disclaimer) é **placeholder**. Revise com um advogado antes do lançamento.
- O preview do produto é simulado e está marcado como "Simulated".
- **MFA (step-up) obrigatório antes de trading.** A conexão com corretoras é só leitura e sai sem MFA de propósito. Qualquer ação que mexa em dinheiro, envie ordem ou peça permissão `trade` exige MFA verificado no servidor (`aal2`). Ver [ADR 0002](docs/decisions/0002-brokerage-connections-with-snaptrade.md).
- **Regras do SnapTrade:** antes de guardar dados de corretora, mandá-los para uma IA ou fazer trading, leia [docs/snaptrade-rules.md](docs/snaptrade-rules.md). Lá também estão o checklist de lançamento e os runbooks de incidente e de exclusão de dados.
- **Script para apagar um usuário no SnapTrade (antes do lançamento).** Nem o dashboard nem a CLI do SnapTrade apagam um usuário: precisa de uma chamada assinada a `DELETE /snapTrade/deleteUser`. Sem esse script, não conseguimos atender um pedido de exclusão de dados, que os termos deles exigem. Não foi feito de propósito; ver a regra 8 em [docs/snaptrade-rules.md](docs/snaptrade-rules.md).
- **Antes de abrir as conexões em produção:** rate limit por usuário nas actions de conectar e desconectar e no webhook público, cadastrar a URL de produção do webhook no SnapTrade, email ao usuário quando a conexão quebra (precisa da decisão de fila), monitoramento para cumprir o aviso de incidente em 24h e a Política de Privacidade citando o SnapTrade.
- Próximos passos:
  - Supabase real
  - Rate limit (Upstash) e Cloudflare Turnstile
  - Envio automático do e-mail de boas-vindas pela API do Resend
  - Indicação e posição na fila
  - Analytics
  - Playwright E2E e CI
  - OG image
