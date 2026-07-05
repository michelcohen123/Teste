import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { AdminMatchRow } from "@/components/AdminMatchRow";
import { Card, EmptyState } from "@/components/ui/primitives";
import { ShieldIcon } from "@/components/ui/icons";
import { provider, DEMO_MODE } from "@/lib/data";
import { getUserId } from "@/lib/auth";
import { STAGE_LABEL, type Stage } from "@/lib/types";

export const metadata: Metadata = { title: "Admin" };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const userId = await getUserId();
  const profile = userId ? await provider.getProfile(userId) : null;

  if (!profile?.isAdmin) {
    return (
      <AppShell title="Admin">
        <EmptyState
          icon={<ShieldIcon />}
          title="Acesso restrito"
          description="Só administradores podem lançar resultados. Peça acesso a quem gerencia o bolão."
        />
      </AppShell>
    );
  }

  const matches = await provider.getMatches();
  const byStage = new Map<Stage, typeof matches>();
  for (const m of matches) {
    const list = byStage.get(m.stage) ?? [];
    list.push(m);
    byStage.set(m.stage, list);
  }

  return (
    <AppShell title="Lançar resultados">
      <p className="-mt-3 mb-5 text-[13px] leading-relaxed text-text-dim">
        Resultados nunca são inventados: sem placar lançado aqui, o jogo fica
        como <em>aguardando resultado</em>.
        {DEMO_MODE &&
          " Em modo demo qualquer visitante é admin e os resultados lançados não persistem em deploy serverless — configure o Supabase (grátis) para valer de verdade."}
      </p>
      <div className="space-y-6">
        {[...byStage.entries()].map(([stage, list]) => (
          <section key={stage}>
            <h2 className="mb-2 text-[13px] font-bold uppercase tracking-widest text-text-faint">
              {STAGE_LABEL[stage]}
            </h2>
            <Card className="overflow-hidden p-0">
              <ul className="divide-y divide-line/60">
                {list.map((m) => (
                  <AdminMatchRow key={m.id} match={m} />
                ))}
              </ul>
            </Card>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
