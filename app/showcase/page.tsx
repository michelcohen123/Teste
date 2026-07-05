import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { MatchCard } from "@/components/MatchCard";
import { RankingRow } from "@/components/RankingRow";
import { Flag } from "@/components/ui/Flag";
import {
  Avatar,
  Button,
  Card,
  EmptyState,
  LiveBadge,
  MatchCardSkeleton,
  PointsBadge,
  RankingRowSkeleton,
  StatusChip,
} from "@/components/ui/primitives";
import { BallIcon, TrophyIcon, UsersIcon } from "@/components/ui/icons";
import type { Match, RankingEntry } from "@/lib/types";

export const metadata: Metadata = { title: "Design system" };

/* Jogos REAIS da Copa 2026 usados como fixtures visuais.
   O card "ao vivo" tem placar simulado e está rotulado como simulação. */
const finishedReal: Match = {
  id: 77,
  stage: "R32",
  group: null,
  kickoffAt: "2026-06-30T19:00:00Z",
  stadium: "MetLife Stadium",
  city: "East Rutherford",
  home: "France",
  away: "Sweden",
  homeCode: "fr",
  awayCode: "se",
  status: "finished",
  homeScore: 3,
  awayScore: 0,
  pens: null,
};

const finishedPens: Match = {
  id: 74,
  stage: "R32",
  group: null,
  kickoffAt: "2026-06-29T20:30:00Z",
  stadium: "Gillette Stadium",
  city: "Boston",
  home: "Germany",
  away: "Paraguay",
  homeCode: "de",
  awayCode: "py",
  status: "finished",
  homeScore: 1,
  awayScore: 1,
  pens: "3-4",
};

const upcoming: Match = {
  id: 93,
  stage: "R16",
  group: null,
  kickoffAt: "2026-07-06T19:00:00Z",
  stadium: "AT&T Stadium",
  city: "Arlington",
  home: "Portugal",
  away: "Spain",
  homeCode: "pt",
  awayCode: "es",
  status: "scheduled",
  homeScore: null,
  awayScore: null,
  pens: null,
};

const liveSimulated: Match = {
  ...upcoming,
  id: -1,
  status: "live",
  homeScore: 1,
  awayScore: 0,
};

const tbd: Match = {
  id: 99,
  stage: "QF",
  group: null,
  kickoffAt: "2026-07-11T21:00:00Z",
  stadium: "Hard Rock Stadium",
  city: "Miami Gardens",
  home: "Vencedor do jogo 91",
  away: "Vencedor do jogo 92",
  homeCode: null,
  awayCode: null,
  status: "scheduled",
  homeScore: null,
  awayScore: null,
  pens: null,
};

const rankingSample: RankingEntry[] = [
  { userId: "1", name: "Marina Duarte", avatarUrl: null, points: 87, exactCount: 9, predictionsCount: 68, position: 1 },
  { userId: "2", name: "Rafael Nunes", avatarUrl: null, points: 82, exactCount: 7, predictionsCount: 70, position: 2 },
  { userId: "3", name: "Ana Clara", avatarUrl: null, points: 79, exactCount: 7, predictionsCount: 66, position: 3 },
  { userId: "4", name: "Você", avatarUrl: null, points: 74, exactCount: 6, predictionsCount: 64, position: 4 },
  { userId: "5", name: "Dudu Ferraz", avatarUrl: null, points: 70, exactCount: 5, predictionsCount: 69, position: 5 },
];

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-10">
      <h2 className="mb-1 text-[13px] font-bold uppercase tracking-widest text-text-faint">
        {title}
      </h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

function Swatch({ name, varName }: { name: string; varName: string }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className="size-10 shrink-0 rounded-xl border border-line"
        style={{ background: `var(${varName})` }}
      />
      <div className="min-w-0">
        <p className="text-[13px] font-semibold">{name}</p>
        <p className="font-mono text-[11px] text-text-faint">{varName}</p>
      </div>
    </div>
  );
}

export default function ShowcasePage() {
  return (
    <AppShell title="Design system">
      <p className="-mt-2 mb-8 text-[13px] leading-relaxed text-text-dim">
        Tokens e componentes base do Copa Bolão. Os cards usam jogos reais da
        Copa 2026; o card “ao vivo” tem placar <strong>simulado</strong> apenas
        para validação visual.
      </p>

      <Section title="Cor — superfícies e marca">
        <Card className="grid grid-cols-2 gap-4 p-4">
          <Swatch name="Fundo" varName="--color-bg" />
          <Swatch name="Superfície" varName="--color-surface" />
          <Swatch name="Superfície 2" varName="--color-surface-2" />
          <Swatch name="Superfície 3" varName="--color-surface-3" />
          <Swatch name="Linha" varName="--color-line" />
          <Swatch name="Marca" varName="--color-brand" />
          <Swatch name="Ao vivo" varName="--color-live" />
          <Swatch name="Ouro (exato)" varName="--color-gold" />
        </Card>
      </Section>

      <Section title="Tipografia — hierarquia numérica">
        <Card className="space-y-4 p-5">
          <div className="flex items-baseline gap-3">
            <span className="tnum text-5xl font-extrabold leading-none">3–1</span>
            <span className="text-[11px] uppercase tracking-wide text-text-faint">
              placar · 48/800
            </span>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="tnum text-2xl font-extrabold">87 pts</span>
            <span className="text-[11px] uppercase tracking-wide text-text-faint">
              pontos · 24/800
            </span>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-xl font-bold tracking-tight">Oitavas de final</span>
            <span className="text-[11px] uppercase tracking-wide text-text-faint">
              título · 20/700
            </span>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-[14px] font-medium">Portugal × Espanha</span>
            <span className="text-[11px] uppercase tracking-wide text-text-faint">
              corpo · 14/500
            </span>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-[11px] font-medium uppercase tracking-wide text-text-faint">
              Grupo A · Estadio Azteca
            </span>
            <span className="text-[11px] uppercase tracking-wide text-text-faint">
              meta · 11/500
            </span>
          </div>
        </Card>
      </Section>

      <Section title="MatchCard — aberto para palpite (interativo)">
        <MatchCard match={upcoming} />
      </Section>

      <Section title="MatchCard — ao vivo (placar simulado)">
        <MatchCard match={liveSimulated} prediction={{ matchId: -1, homeScore: 2, awayScore: 0, points: null, updatedAt: "" }} />
      </Section>

      <Section title="MatchCard — encerrado">
        <MatchCard
          match={finishedReal}
          prediction={{ matchId: 77, homeScore: 3, awayScore: 0, points: 5, updatedAt: "" }}
        />
        <MatchCard
          match={finishedPens}
          prediction={{ matchId: 74, homeScore: 2, awayScore: 1, points: 0, updatedAt: "" }}
        />
        <MatchCard match={finishedReal} />
      </Section>

      <Section title="MatchCard — vaga indefinida no chaveamento">
        <MatchCard match={tbd} readOnly />
      </Section>

      <Section title="Ranking">
        <Card className="overflow-hidden p-0">
          <ul>
            {rankingSample.map((e) => (
              <RankingRow key={e.userId} entry={e} highlight={e.name === "Você"} />
            ))}
          </ul>
        </Card>
      </Section>

      <Section title="Skeletons (loading)">
        <MatchCardSkeleton />
        <Card className="overflow-hidden p-0">
          <RankingRowSkeleton />
          <RankingRowSkeleton />
        </Card>
      </Section>

      <Section title="Badges e chips">
        <Card className="flex flex-wrap items-center gap-3 p-4">
          <LiveBadge />
          <LiveBadge minute="67’" />
          <StatusChip>Encerrado</StatusChip>
          <StatusChip tone="info">Em andamento</StatusChip>
          <StatusChip tone="brand">Hoje</StatusChip>
          <PointsBadge points={5} />
          <PointsBadge points={3} />
          <PointsBadge points={2} />
          <PointsBadge points={0} />
        </Card>
      </Section>

      <Section title="Botões">
        <Card className="flex flex-wrap items-center gap-3 p-4">
          <Button>Criar bolão</Button>
          <Button variant="secondary">Entrar com código</Button>
          <Button variant="ghost">Cancelar</Button>
          <Button size="sm">Copiar código</Button>
          <Button disabled>Desabilitado</Button>
        </Card>
      </Section>

      <Section title="Avatares e bandeiras">
        <Card className="flex flex-wrap items-center gap-4 p-4">
          <Avatar name="Marina Duarte" size="lg" />
          <Avatar name="Rafael Nunes" size="md" />
          <Avatar name="Ana Clara" size="sm" />
          <span className="mx-2 h-8 w-px bg-line" />
          <Flag code="br" size="lg" />
          <Flag code="ar" size="md" />
          <Flag code="fr" size="md" />
          <Flag code="gb-eng" size="md" />
          <Flag code={null} size="md" />
        </Card>
      </Section>

      <Section title="Estados vazios">
        <EmptyState
          icon={<BallIcon />}
          title="Nenhum palpite ainda"
          description="Seus palpites aparecem aqui assim que você marcar o primeiro placar."
          action={<Button size="sm">Ver jogos de hoje</Button>}
        />
        <EmptyState
          icon={<UsersIcon />}
          title="Seu bolão está vazio"
          description="Compartilhe o código de convite para chamar os amigos para a disputa."
          action={<Button size="sm" variant="secondary">Copiar código</Button>}
        />
        <EmptyState
          icon={<TrophyIcon />}
          title="Ranking em formação"
          description="A pontuação aparece quando os primeiros resultados forem confirmados."
        />
      </Section>
    </AppShell>
  );
}
