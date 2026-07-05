import { AppShell } from "@/components/AppShell";
import { MatchCardSkeleton, Skeleton } from "@/components/ui/primitives";

export default function Loading() {
  return (
    <AppShell
      headerExtra={
        <div className="mx-auto flex w-full max-w-md gap-1.5 px-4 pb-3 pt-1 md:max-w-3xl">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-16 rounded-full" />
          ))}
        </div>
      }
    >
      <Skeleton className="mb-4 h-5 w-32" />
      <div className="space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <MatchCardSkeleton key={i} />
        ))}
      </div>
    </AppShell>
  );
}
