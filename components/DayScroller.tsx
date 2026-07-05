"use client";

import { clsx } from "clsx";
import { useEffect, useRef, useState } from "react";

export interface DayChip {
  key: string; // YYYY-MM-DD
  label: string; // "Dom 5 jul"
  isToday: boolean;
  count: number;
}

/**
 * Faixa horizontal de dias (padrão FotMob). Clique rola até a seção do dia;
 * ao montar, centraliza no dia de hoje.
 */
export function DayScroller({ days }: { days: DayChip[] }) {
  const [active, setActive] = useState(
    () => days.find((d) => d.isToday)?.key ?? days[0]?.key
  );
  const scrollerRef = useRef<HTMLDivElement>(null);
  const didInit = useRef(false);

  useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;
    const today = days.find((d) => d.isToday);
    if (today) {
      // centraliza o chip e posiciona a lista no dia atual
      document
        .getElementById(`chip-${today.key}`)
        ?.scrollIntoView({ inline: "center", block: "nearest" });
      document
        .getElementById(`day-${today.key}`)
        ?.scrollIntoView({ block: "start" });
    }
  }, [days]);

  function go(key: string) {
    setActive(key);
    document.getElementById(`day-${key}`)?.scrollIntoView({
      block: "start",
      behavior: "smooth",
    });
  }

  return (
    <div
      ref={scrollerRef}
      className="scrollbar-none mx-auto flex w-full max-w-md gap-1.5 overflow-x-auto px-4 pb-3 pt-1 md:max-w-3xl"
      style={{ scrollbarWidth: "none" }}
    >
      {days.map((d) => {
        const isActive = d.key === active;
        return (
          <button
            key={d.key}
            id={`chip-${d.key}`}
            type="button"
            onClick={() => go(d.key)}
            className={clsx(
              "shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors duration-150",
              isActive
                ? "bg-brand text-on-brand"
                : d.isToday
                  ? "bg-brand/12 text-brand"
                  : "bg-surface-2 text-text-dim hover:bg-surface-3 hover:text-text"
            )}
          >
            {d.isToday ? "Hoje" : d.label}
          </button>
        );
      })}
    </div>
  );
}
