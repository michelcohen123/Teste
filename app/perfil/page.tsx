import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { NameEditor } from "@/components/NameEditor";
import { Flag } from "@/components/ui/Flag";
import {
  Avatar,
  Card,
  EmptyState,
  PointsBadge,
  StatusChip,
} from "@/components/ui/primitives";
import { BallIcon } from "@/components/ui/icons";
import { provider, DEMO_MODE } from "@/lib/data";
import { getUserId } from "@/lib/auth";
import { teamShort } from "@/lib/teams";
import { formatDayLabel } from "@/lib/format";
import type { Match, Prediction } from "@/lib/types";

export const metadata: Metadata = { title: "Perfil" };
export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const userId = await getUserId();
  const profile = userId ? await provider.getProfile(userId) : null;

  if (!userId || !profile) {
    return (
      <AppShell title="Perfil">
        <EmptyState
          icon={<BallIcon />}
          title="Entre para palpitar"
          description="Faça login para salvar seus palpites e disputar o ranking."
        />
      </AppShell>
    );
  }

  const [predictions, matches, ranking] = await Promise.all([
    provider.getPredictions(userId),
    provider.getMatches(),
    provider.getRanking(null),
  ]);

  const me = ranking.find((r) => r.userId === userId);
  const matchById = new Map(matches.map((m) => [m.id, m]));
  const history = predictions
    .map((p) => ({ prediction: p, match: matchById.get(p.matchId) }))
    .filter((h): h is { prediction: Prediction; match: Match } => Boolean(h.match))
    .sort((a, b) => b.match.kickoffAt.localeCompare(a.match.kickoffAt));

  return (
    <AppShell>
      <div className="mb-6 flex items-center gap-4">
        <Avatar name={profile.name} src={profile.avatarUrl} size="xl" />
        <div className="min-w-0">
          <NameEditor name={profile.name} />
          <p className="mt-1 text-[12px] text-text-faint">
            {DEMO_MODE ? "Visitante · modo demo" : "Conectado"}
          </p>
        </div>
      </div>

      <Card className="mb-8 grid grid-cols-3 divide-x divide-line/60 py-4 text-center">
        <div>
          <p className="tnum text-2xl font-extrabold leading-none">
            {me ? `${me.position}º` : "—"}
          </p>
          <p className="mt-1.5 text-[11px] font-medium uppercase tracking-wide text-text-faint">
            Posição
          </p>
        </div>
        <div>
          <p className="tnum text-2xl font-extrabold leading-none">
            {me?.points ?? 0}
          </p>
          <p className="mt-1.5 text-[11px] font-medium uppercase tracking-wide text-text-faint">
            Pontos
          </p>
        </div>
        <div>
          <p className="tnum text-2xl font-extrabold leading-none">
            {me?.exactCount ?? 0}
          </p>
          <p className="mt-1.5 text-[11px] font-medium uppercase tracking-wide text-text-faint">
            Placares exatos
          </p>
        </div>
      </Card>

      <h2 className="mb-3 text-[13px] font-bold uppercase tracking-widest text-text-faint">
        Histórico de palpites
      </h2>

      {history.length === 0 ? (
        <EmptyState
          icon={<BallIcon />}
          title="Nenhum palpite ainda"
          description="Seus palpites e pontos por jogo aparecem aqui assim que você marcar o primeiro placar."
        />
      ) : (
        <Card className="overflow-hidden p-0">
          <ul className="divide-y divide-line/60">
            {history.map(({ prediction, match }) => (
              <li key={match.id} className="flex items-center gap-3 px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <Flag code={match.homeCode} size="sm" />
                  <Flag code={match.awayCode} size="sm" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold">
                    {teamShort(match.homeCode, match.home)}
                    <span className="tnum mx-1.5 text-text-dim">
                      {match.status === "finished"
                        ? `${match.homeScore}–${match.awayScore}`
                        : "×"}
                    </span>
                    {teamShort(match.awayCode, match.away)}
                  </p>
                  <p className="tnum mt-0.5 text-[11px] text-text-faint">
                    Palpite {prediction.homeScore}–{prediction.awayScore}
                    <span className="mx-1.5 text-line-strong">·</span>
                    {formatDayLabel(match.kickoffAt)}
                  </p>
                </div>
                {match.status === "finished" && prediction.points !== null ? (
                  <PointsBadge points={prediction.points} />
                ) : (
                  <StatusChip>
                    {match.status === "live" ? "Ao vivo" : "Aguardando"}
                  </StatusChip>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </AppShell>
  );
}
