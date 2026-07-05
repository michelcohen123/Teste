"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import {
  BallIcon,
  TrophyIcon,
  UsersIcon,
  UserIcon,
} from "@/components/ui/icons";

const TABS = [
  { href: "/", label: "Jogos", icon: BallIcon },
  { href: "/ranking", label: "Ranking", icon: TrophyIcon },
  { href: "/boloes", label: "Bolões", icon: UsersIcon },
  { href: "/perfil", label: "Perfil", icon: UserIcon },
] as const;

export function isTabActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

/** Navegação inferior no mobile; no desktop vira nav do header (ver AppShell) */
export function TabBar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/85 backdrop-blur-xl md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto grid h-[60px] max-w-md grid-cols-4">
        {TABS.map(({ href, label, icon: Icon }) => {
          const active = isTabActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={clsx(
                "group flex flex-col items-center justify-center gap-0.5 transition-colors duration-150",
                active ? "text-brand" : "text-text-faint hover:text-text-dim"
              )}
            >
              <span
                className={clsx(
                  "flex h-7 w-12 items-center justify-center rounded-full transition-all duration-200",
                  active && "bg-brand/12"
                )}
              >
                <Icon className="size-[22px]" strokeWidth={active ? 2.1 : 1.7} />
              </span>
              <span
                className={clsx(
                  "text-[10px] leading-none tracking-wide",
                  active ? "font-bold" : "font-medium"
                )}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/** Nav horizontal para desktop (md+) */
export function DesktopNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Navegação principal" className="hidden items-center gap-1 md:flex">
      {TABS.map(({ href, label, icon: Icon }) => {
        const active = isTabActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={clsx(
              "flex items-center gap-2 rounded-full px-4 py-2 text-sm transition-colors duration-150",
              active
                ? "bg-brand/12 font-semibold text-brand"
                : "font-medium text-text-dim hover:bg-surface-2 hover:text-text"
            )}
          >
            <Icon className="size-[18px]" strokeWidth={active ? 2.1 : 1.8} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
