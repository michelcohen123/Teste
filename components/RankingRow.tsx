"use client";

import { clsx } from "clsx";
import { motion } from "motion/react";
import type { RankingEntry } from "@/lib/types";
import { Avatar } from "@/components/ui/primitives";

const MEDAL = {
  1: "bg-gold/15 text-gold",
  2: "bg-[#c7d3e3]/15 text-[#c7d3e3]",
  3: "bg-[#d9915b]/18 text-[#d9915b]",
} as const;

export function RankingRow({
  entry,
  highlight = false,
  dense = false,
}: {
  entry: RankingEntry;
  highlight?: boolean;
  dense?: boolean;
}) {
  const medal = MEDAL[entry.position as 1 | 2 | 3];
  return (
    <motion.li
      layout
      transition={{ type: "spring", stiffness: 500, damping: 40 }}
      className={clsx(
        "flex items-center gap-3 px-4",
        dense ? "py-2.5" : "py-3",
        highlight && "bg-brand/6"
      )}
    >
      <span
        className={clsx(
          "tnum flex size-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold",
          medal ?? "text-text-faint"
        )}
      >
        {entry.position}
      </span>
      <Avatar name={entry.name} src={entry.avatarUrl} size={dense ? "sm" : "md"} />
      <div className="min-w-0 flex-1">
        <p
          className={clsx(
            "truncate text-[14px] leading-tight",
            highlight ? "font-bold text-brand" : "font-medium text-text"
          )}
        >
          {entry.name}
          {highlight && <span className="ml-1.5 text-[11px] font-semibold text-brand/70">você</span>}
        </p>
        <p className="tnum mt-0.5 text-[11px] leading-none text-text-faint">
          {entry.exactCount} {entry.exactCount === 1 ? "placar exato" : "placares exatos"}
        </p>
      </div>
      <span className="tnum text-lg font-extrabold leading-none">
        {entry.points}
        <span className="ml-1 text-[10px] font-semibold uppercase text-text-faint">pts</span>
      </span>
    </motion.li>
  );
}
