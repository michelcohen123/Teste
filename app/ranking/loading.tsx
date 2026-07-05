import { AppShell } from "@/components/AppShell";
import { Card, RankingRowSkeleton, Skeleton } from "@/components/ui/primitives";

export default function Loading() {
  return (
    <AppShell title="Ranking geral">
      <Card className="mb-4 flex items-end justify-center gap-8 px-4 pb-5 pt-6">
        <Skeleton className="size-12 rounded-full" />
        <Skeleton className="size-20 rounded-full" />
        <Skeleton className="size-12 rounded-full" />
      </Card>
      <Card className="overflow-hidden p-0">
        {Array.from({ length: 8 }).map((_, i) => (
          <RankingRowSkeleton key={i} />
        ))}
      </Card>
    </AppShell>
  );
}
