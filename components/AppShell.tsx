import Link from "next/link";
import type { ReactNode } from "react";
import { TabBar, DesktopNav } from "@/components/TabBar";
import { LogoMark } from "@/components/ui/icons";

/**
 * Casca do app: header sticky + conteúdo em coluna mobile-first
 * (max-w-md no mobile, respira no desktop) + TabBar inferior.
 */
export function AppShell({
  children,
  title,
  headerExtra,
}: {
  children: ReactNode;
  title?: string;
  headerExtra?: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-bg/95 backdrop-blur-xl">
        <div className="mx-auto flex h-14 w-full max-w-md items-center justify-between gap-3 px-4 md:max-w-3xl">
          <Link href="/" className="flex items-center gap-2.5">
            <LogoMark className="size-7" />
            <span className="text-[15px] font-bold tracking-tight">
              Copa Bolão
              <span className="ml-2 rounded-md bg-surface-3 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-text-dim">
                2026
              </span>
            </span>
          </Link>
          <DesktopNav />
        </div>
        {headerExtra}
      </header>

      <main className="mx-auto w-full max-w-md flex-1 px-4 pb-[84px] pt-4 md:max-w-3xl md:pb-10">
        {title ? (
          <h1 className="mb-4 text-xl font-bold tracking-tight">{title}</h1>
        ) : null}
        {children}
      </main>

      <TabBar />
    </div>
  );
}
