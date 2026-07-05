import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { RankingLive } from "@/components/RankingLive";
import { provider } from "@/lib/data";
import { getUserId } from "@/lib/auth";

export const metadata: Metadata = { title: "Ranking" };
export const dynamic = "force-dynamic";

export default async function RankingPage() {
  const [entries, userId] = await Promise.all([
    provider.getRanking(null),
    getUserId(),
  ]);
  return (
    <AppShell title="Ranking geral">
      <p className="-mt-3 mb-4 text-[12px] text-text-faint">
        Desempate por placares exatos · atualiza em tempo real
      </p>
      <RankingLive initial={entries} currentUserId={userId} />
    </AppShell>
  );
}
