import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { PoolActions } from "@/components/PoolActions";
import { Card, EmptyState } from "@/components/ui/primitives";
import { ChevronRightIcon, UsersIcon } from "@/components/ui/icons";
import { provider } from "@/lib/data";
import { getUserId } from "@/lib/auth";

export const metadata: Metadata = { title: "Bolões" };
export const dynamic = "force-dynamic";

export default async function PoolsPage() {
  const userId = await getUserId();
  const pools = userId ? await provider.getPools(userId) : [];

  return (
    <AppShell title="Bolões">
      <div className="space-y-6">
        <PoolActions />

        {pools.length === 0 ? (
          <EmptyState
            icon={<UsersIcon />}
            title="Você ainda não está em nenhum bolão"
            description="Crie um bolão para desafiar os amigos ou entre com um código de convite."
          />
        ) : (
          <div>
            <h2 className="mb-3 text-[13px] font-bold uppercase tracking-widest text-text-faint">
              Meus bolões
            </h2>
            <ul className="space-y-3">
              {pools.map((pool) => (
                <Card key={pool.id} as="li" className="p-0">
                  <Link
                    href={`/boloes/${pool.id}`}
                    className="flex items-center gap-3.5 p-4 transition-colors hover:bg-surface-2"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand/12 text-brand">
                      <UsersIcon className="size-6" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold">
                        {pool.name}
                      </span>
                      <span className="tnum mt-0.5 block text-[12px] text-text-dim">
                        {pool.membersCount}{" "}
                        {pool.membersCount === 1 ? "participante" : "participantes"}
                        <span className="mx-1.5 text-line-strong">·</span>
                        <span className="font-mono tracking-wider">{pool.code}</span>
                      </span>
                    </span>
                    <ChevronRightIcon className="size-5 shrink-0 text-text-faint" />
                  </Link>
                </Card>
              ))}
            </ul>
          </div>
        )}
      </div>
    </AppShell>
  );
}
