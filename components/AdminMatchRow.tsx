"use client";

import { useState, useTransition } from "react";
import { clsx } from "clsx";
import type { Match, MatchStatus } from "@/lib/types";
import { teamShort } from "@/lib/teams";
import { setMatchResultAction } from "@/app/actions";
import { Flag } from "@/components/ui/Flag";
import { CheckIcon } from "@/components/ui/icons";
import { formatDayLabel } from "@/lib/format";

const STATUS_OPTIONS: { value: MatchStatus; label: string }[] = [
  { value: "scheduled", label: "Agendado" },
  { value: "live", label: "Ao vivo" },
  { value: "finished", label: "Encerrado" },
];

function scoreInput(value: string, set: (v: string) => void, label: string) {
  return (
    <input
      type="number"
      inputMode="numeric"
      min={0}
      max={20}
      value={value}
      aria-label={label}
      placeholder="–"
      onChange={(e) => set(e.target.value)}
      className="tnum h-9 w-11 rounded-lg border border-line bg-surface-2 text-center text-[15px] font-bold outline-none placeholder:text-text-faint focus:border-brand focus:ring-2 focus:ring-brand/25"
    />
  );
}

export function AdminMatchRow({ match }: { match: Match }) {
  const [home, setHome] = useState(match.homeScore?.toString() ?? "");
  const [away, setAway] = useState(match.awayScore?.toString() ?? "");
  const [pens, setPens] = useState(match.pens ?? "");
  const [status, setStatus] = useState<MatchStatus>(match.status);
  const [state, setState] = useState<"idle" | "saved" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function save() {
    setState("idle");
    startTransition(async () => {
      const res = await setMatchResultAction(match.id, {
        status,
        homeScore: home === "" ? null : parseInt(home, 10),
        awayScore: away === "" ? null : parseInt(away, 10),
        pens: pens.trim() || null,
      });
      if (res.ok) {
        setState("saved");
        setTimeout(() => setState("idle"), 2000);
      } else {
        setState("error");
        setError(res.error);
      }
    });
  }

  const knockoutDraw =
    home !== "" && away !== "" && home === away && match.stage !== "GROUP";

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3">
      <span className="tnum w-8 shrink-0 text-[11px] font-bold text-text-faint">
        #{match.id}
      </span>
      <div className="flex w-40 min-w-0 shrink-0 items-center gap-1.5">
        <Flag code={match.homeCode} size="sm" />
        <span className="text-[13px] font-semibold">
          {teamShort(match.homeCode, match.home)}
        </span>
        <span className="text-[11px] text-text-faint">×</span>
        <span className="text-[13px] font-semibold">
          {teamShort(match.awayCode, match.away)}
        </span>
        <Flag code={match.awayCode} size="sm" />
      </div>
      <span className="hidden w-20 text-[11px] text-text-faint sm:block">
        {formatDayLabel(match.kickoffAt)}
      </span>

      <div className="flex items-center gap-1.5">
        {scoreInput(home, setHome, `Gols ${match.home}`)}
        <span className="text-text-faint">–</span>
        {scoreInput(away, setAway, `Gols ${match.away}`)}
      </div>

      {knockoutDraw && (
        <input
          value={pens}
          onChange={(e) => setPens(e.target.value)}
          placeholder="pên. 4-2"
          aria-label="Pênaltis"
          className="tnum h-9 w-20 rounded-lg border border-line bg-surface-2 px-2 text-center text-[12px] font-semibold outline-none placeholder:text-text-faint focus:border-brand"
        />
      )}

      <select
        value={status}
        onChange={(e) => setStatus(e.target.value as MatchStatus)}
        aria-label="Status do jogo"
        className="h-9 rounded-lg border border-line bg-surface-2 px-2 text-[12px] font-semibold outline-none focus:border-brand"
      >
        {STATUS_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>

      <button
        type="button"
        onClick={save}
        disabled={pending}
        className={clsx(
          "flex h-9 items-center gap-1.5 rounded-full px-4 text-[13px] font-bold transition-all active:scale-95 disabled:opacity-40",
          state === "saved"
            ? "bg-brand/15 text-brand"
            : "bg-brand text-on-brand hover:bg-brand-strong"
        )}
      >
        {state === "saved" ? (
          <>
            <CheckIcon className="size-4" /> Salvo
          </>
        ) : pending ? (
          "Salvando…"
        ) : (
          "Salvar"
        )}
      </button>
      {state === "error" && (
        <span className="text-[12px] font-medium text-live">{error}</span>
      )}
    </li>
  );
}
