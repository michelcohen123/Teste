import { AppShell } from "@/components/AppShell";
import { MatchCard } from "@/components/MatchCard";
import { DayScroller, type DayChip } from "@/components/DayScroller";
import { EmptyState } from "@/components/ui/primitives";
import { BallIcon } from "@/components/ui/icons";
import { provider } from "@/lib/data";
import { getUserId } from "@/lib/auth";
import { dayKey, formatDayLabel, isToday } from "@/lib/format";
import { STAGE_LABEL, type Match } from "@/lib/types";

export const dynamic = "force-dynamic";

interface DaySection {
  key: string;
  label: string;
  today: boolean;
  stage: Match["stage"];
  matches: Match[];
}

export default async function MatchesPage() {
  const userId = await getUserId();
  const [matches, predictions] = await Promise.all([
    provider.getMatches(),
    userId ? provider.getPredictions(userId) : Promise.resolve([]),
  ]);
  const predMap = new Map(predictions.map((p) => [p.matchId, p]));

  const sections: DaySection[] = [];
  for (const m of matches) {
    const key = dayKey(m.kickoffAt);
    let section = sections[sections.length - 1];
    if (!section || section.key !== key) {
      section = {
        key,
        label: formatDayLabel(m.kickoffAt),
        today: isToday(m.kickoffAt),
        stage: m.stage,
        matches: [],
      };
      sections.push(section);
    }
    section.matches.push(m);
  }

  const days: DayChip[] = sections.map((s) => ({
    key: s.key,
    label: s.label,
    isToday: s.today,
    count: s.matches.length,
  }));

  return (
    <AppShell headerExtra={<DayScroller days={days} />}>
      {sections.length === 0 ? (
        <EmptyState
          icon={<BallIcon />}
          title="Sem jogos por aqui"
          description="A tabela da Copa 2026 ainda não foi carregada. Rode o seed do banco para começar."
        />
      ) : (
        <div className="space-y-8">
          {sections.map((s) => (
            <section key={s.key} id={`day-${s.key}`} className="scroll-mt-28">
              <div className="mb-3 flex items-baseline justify-between">
                <h2 className="text-[15px] font-bold tracking-tight">
                  {s.today ? "Hoje" : s.label}
                  {s.today && (
                    <span className="ml-2 text-[12px] font-medium text-text-faint">
                      {s.label}
                    </span>
                  )}
                </h2>
                <span className="text-[11px] font-medium uppercase tracking-wide text-text-faint">
                  {STAGE_LABEL[s.stage]}
                </span>
              </div>
              <div className="space-y-3">
                {s.matches.map((m) => (
                  <MatchCard key={m.id} match={m} prediction={predMap.get(m.id)} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </AppShell>
  );
}
