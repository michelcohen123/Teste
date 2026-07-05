# ⚽ Copa Bolão — Copa do Mundo 2026

Bolão da Copa 2026 com cara de produto: palpite nos placares, pontue quando
acertar e dispute o ranking geral ou bolões privados com os amigos.

**Stack:** Next.js (App Router) + TypeScript + Tailwind CSS v4 + Supabase
(auth social, Postgres, realtime) · Deploy na Vercel.

## Funcionalidades

- **Tabela da Copa 2026** — os 104 jogos reais (grupos + mata-mata), com data,
  horário no fuso de Brasília, bandeiras, estádio e status
  (agendado · ao vivo · encerrado · aguardando resultado)
- **Palpites** — placar exato direto no card do jogo, com autosave e feedback
  animado; edição **trava no kickoff** (na UI e por RLS no banco)
- **Pontuação automática** quando o resultado é lançado:
  | Acerto | Pontos |
  |---|---|
  | Placar exato | **5** |
  | Vencedor + saldo de gols | **3** |
  | Só o vencedor (ou empate sem placar exato) | **2** |
  | Errou | **0** |
- **Ranking em tempo real** — sem refresh manual (Supabase realtime; polling
  no modo demo), desempate por nº de placares exatos
- **Bolões privados** — crie um grupo, convide com código `COPA-XXXX` e veja
  o ranking só do grupo
- **Perfil** — nome editável, estatísticas e histórico de palpites com pontos
  por jogo
- **Admin** (`/admin`) — painel mínimo para lançar resultados manualmente
- **Design system** (`/showcase`) — tokens e componentes em todos os estados

## Rodando localmente (modo demo, sem credenciais)

```bash
npm install
npm run dev
```

Sem variáveis do Supabase o app entra em **modo demo**: os jogos e resultados
reais vêm do seed local (`data/wc2026.json`), cada visitante recebe um perfil
por cookie, todo visitante é admin, e o ranking é preenchido por usuários-bot
fictícios (apenas para dar vida à interface — os resultados dos jogos nunca
são inventados).

## Produção com Supabase

1. Crie um projeto no [Supabase](https://supabase.com) e rode, no SQL Editor:
   - `supabase/migrations/0001_init.sql` (schema, RLS, trigger de pontuação,
     realtime)
   - `supabase/seed.sql` (os 104 jogos reais da Copa 2026)
2. Ative o provider **Google** em Authentication → Providers e adicione
   `https://SEU-DOMINIO/auth/callback` às Redirect URLs.
3. Configure as variáveis (local: `.env.local`; Vercel: Project → Settings →
   Environment Variables):

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   ```

4. Para dar acesso ao painel de resultados:
   `update public.profiles set is_admin = true where id = '<user-id>';`
5. Deploy na Vercel: importe o repositório, defina as variáveis e pronto.

## Dados dos jogos — decisão

APIs de futebol (football-data.org, API-Football, TheSportsDB) exigem chave
e/ou têm limites agressivos no plano gratuito — e resultados de bolão precisam
ser auditáveis. Seguimos o caminho recomendado no briefing: a tabela `matches`
é **administrável manualmente**, já populada via seed com os 104 jogos reais
(fixtures e resultados coletados de fontes públicas em 05/07/2026, com
verificação cruzada), e o painel `/admin` lança os resultados seguintes.
**Nunca inventamos resultado**: jogo sem placar lançado fica como
_aguardando resultado_.

- Regerar o seed: `node scripts/build-seed.mjs <dir-com-jsons-de-pesquisa>`
- Observação: os horários de 12 jogos já encerrados da fase de 16 avos
  (28/06–03/07) não estavam disponíveis na fonte e usam 15:00 local como
  aproximação — cosmético, pois esses jogos já têm resultado.
- Integrar uma API paga depois é simples: basta escrever no mesmo shape da
  tabela `matches` (o trigger recalcula os pontos sozinho).

## Estrutura

```
app/            páginas (jogos, ranking, bolões, perfil, admin, showcase, login)
components/     design system + componentes de produto
lib/            tipos, pontuação, formatação, camada de dados (supabase | demo)
supabase/       migrations + seed SQL
data/           seed JSON com os 104 jogos reais
scripts/        build-seed.mjs, screenshot.mjs (revisão visual via Playwright)
```

## Qualidade

- `npm run build` e `npx eslint .` limpos
- Motor de pontuação com casos de borda testados (empate não exato = 2 pts etc.)
- Fluxo e2e verificado via Playwright: palpitar → travar no kickoff →
  lançar resultado → pontos e ranking atualizam
