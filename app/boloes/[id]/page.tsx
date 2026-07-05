import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { RankingLive } from "@/components/RankingLive";
import { CopyCode } from "@/components/CopyCode";
import { getUserId } from "@/lib/auth";
import { provider } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function PoolDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const userId = await getUserId();
  if (!userId) notFound();

  const pool = await provider.getPool(decodeURIComponent(id), userId);
  if (!pool) notFound();

  const entries = await provider.getRanking(pool.id);

  return (
    <AppShell>
      <nav className="mb-3 text-[12px] font-medium text-text-faint">
        <Link href="/boloes" className="transition-colors hover:text-text">
          Bolões
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-text-dim">{pool.name}</span>
      </nav>

      <div className="mb-6">
        <h1 className="text-xl font-bold tracking-tight">{pool.name}</h1>
        <p className="tnum mt-1 text-[12px] text-text-dim">
          {pool.membersCount}{" "}
          {pool.membersCount === 1 ? "participante" : "participantes"} · ranking
          em tempo real
        </p>
        <div className="mt-4 flex items-center gap-3">
          <CopyCode code={pool.code} />
        </div>
        <p className="mt-2 text-[12px] text-text-faint">
          Compartilhe este código para convidar amigos.
        </p>
      </div>

      <RankingLive initial={entries} poolId={pool.id} currentUserId={userId} />
    </AppShell>
  );
}
