"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import type { RankingEntry } from "@/lib/types";
import { RankingRow } from "@/components/RankingRow";
import { Avatar, Card, EmptyState } from "@/components/ui/primitives";
import { TrophyIcon } from "@/components/ui/icons";
import { supabaseEnabled, createSupabaseBrowser } from "@/lib/supabase/client";

/**
 * Ranking vivo: com Supabase, escuta mudanças em matches/predictions via
 * realtime; sem Supabase (modo demo), atualiza por polling leve.
 * Mudanças de posição animam via layout (motion).
 */
export function RankingLive({
  initial,
  poolId = null,
  currentUserId,
  dense = false,
}: {
  initial: RankingEntry[];
  poolId?: string | null;
  currentUserId: string | null;
  dense?: boolean;
}) {
  const [entries, setEntries] = useState(initial);

  useEffect(() => {
    let cancelled = false;
    async function refresh() {
      try {
        const res = await fetch(
          `/api/ranking${poolId ? `?pool=${encodeURIComponent(poolId)}` : ""}`,
          { cache: "no-store" }
        );
        if (!res.ok) return;
        const json = (await res.json()) as { entries: RankingEntry[] };
        if (!cancelled) setEntries(json.entries);
      } catch {
        /* offline — mantém o último estado */
      }
    }

    if (supabaseEnabled()) {
      const supabase = createSupabaseBrowser();
      const channel = supabase
        .channel("ranking-live")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "matches" },
          refresh
        )
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "predictions" },
          refresh
        )
        .subscribe();
      return () => {
        cancelled = true;
        supabase.removeChannel(channel);
      };
    }

    const t = setInterval(refresh, 15_000);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, [poolId]);

  const podium = useMemo(
    () => (dense ? [] : entries.filter((e) => e.position <= 3).slice(0, 3)),
    [entries, dense]
  );
  const hasPoints = entries.some((e) => e.points > 0);

  if (entries.length === 0 || !hasPoints) {
    return (
      <EmptyState
        icon={<TrophyIcon />}
        title="Ranking em formação"
        description="A pontuação aparece quando os primeiros resultados forem confirmados. Garanta seus palpites!"
      />
    );
  }

  const ordered = [1, 0, 2]; // 2º, 1º, 3º
  return (
    <div className="space-y-4">
      {podium.length === 3 && (
        <Card className="px-4 pb-5 pt-6">
          <div className="flex items-end justify-center gap-6">
            {ordered.map((idx) => {
              const e = podium[idx];
              const first = e.position === 1;
              return (
                <motion.div
                  key={e.userId}
                  layout
                  className="flex w-20 flex-col items-center gap-1.5"
                >
                  <div className="relative">
                    <Avatar name={e.name} src={e.avatarUrl} size={first ? "xl" : "lg"} />
                    <span
                      className={
                        "tnum absolute -bottom-1.5 left-1/2 flex size-5 -translate-x-1/2 items-center justify-center rounded-full text-[11px] font-bold ring-2 ring-surface " +
                        (first
                          ? "bg-gold text-[#3d2e00]"
                          : e.position === 2
                            ? "bg-[#c7d3e3] text-[#2a3441]"
                            : "bg-[#d9915b] text-[#3b2210]")
                      }
                    >
                      {e.position}
                    </span>
                  </div>
                  <p className="mt-1.5 w-full truncate text-center text-[12px] font-semibold">
                    {e.name}
                  </p>
                  <p className="tnum text-[15px] font-extrabold leading-none">
                    {e.points}
                    <span className="ml-0.5 text-[9px] font-semibold uppercase text-text-faint">
                      pts
                    </span>
                  </p>
                </motion.div>
              );
            })}
          </div>
        </Card>
      )}

      <Card className="overflow-hidden p-0">
        <ul className="divide-y divide-line/60">
          <AnimatePresence initial={false}>
            {entries.map((e) => (
              <RankingRow
                key={e.userId}
                entry={e}
                dense={dense}
                highlight={e.userId === currentUserId}
              />
            ))}
          </AnimatePresence>
        </ul>
      </Card>
    </div>
  );
}
