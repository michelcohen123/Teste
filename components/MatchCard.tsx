"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { clsx } from "clsx";
import type { Match, Prediction } from "@/lib/types";
import { STAGE_SHORT } from "@/lib/types";
import { teamName } from "@/lib/teams";
import { formatKickoffTime } from "@/lib/format";
import { savePredictionAction } from "@/app/actions";
import { Flag } from "@/components/ui/Flag";
import {
  Card,
  LiveBadge,
  PointsBadge,
  StatusChip,
} from "@/components/ui/primitives";
import { ScoreStepper } from "@/components/ScoreInput";
import { CheckIcon, LockIcon } from "@/components/ui/icons";

type SaveState = "idle" | "dirty" | "saving" | "saved" | "error";

function isOpen(match: Match, now: number): boolean {
  return match.status === "scheduled" && now < new Date(match.kickoffAt).getTime();
}

function TeamSide({
  name,
  code,
  align,
  winner,
}: {
  name: string;
  code: string | null;
  align: "left" | "right";
  winner: boolean | null;
}) {
  const label = teamName(code, name);
  const defined = Boolean(code);
  return (
    <div
      className={clsx(
        "flex min-w-0 items-center gap-2.5",
        align === "right" && "flex-row-reverse"
      )}
    >
      <Flag code={code} size="md" />
      <span
        className={clsx(
          "min-w-0 truncate text-[14px] leading-tight",
          align === "right" && "text-right",
          !defined && "text-text-faint text-[13px]",
          winner === false ? "text-text-dim" : "text-text",
          winner === true && "font-semibold",
          winner === null && defined && "font-medium"
        )}
      >
        {label}
      </span>
    </div>
  );
}

export function MatchCard({
  match,
  prediction,
  readOnly = false,
}: {
  match: Match;
  prediction?: Prediction | null;
  readOnly?: boolean;
}) {
  const [home, setHome] = useState<number | null>(prediction?.homeScore ?? null);
  const [away, setAway] = useState<number | null>(prediction?.awayScore ?? null);
  const [save, setSave] = useState<SaveState>("idle");
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [, startTransition] = useTransition();

  // "aberto" avaliado no cliente para travar exatamente no kickoff
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  const open = !readOnly && isOpen(match, now);
  const finished = match.status === "finished";
  const live = match.status === "live";
  const awaiting =
    match.status === "scheduled" && now >= new Date(match.kickoffAt).getTime();

  function scheduleSave(h: number | null, a: number | null) {
    if (h === null || a === null) {
      setSave("dirty");
      return;
    }
    setSave("dirty");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setSave("saving");
      startTransition(async () => {
        const res = await savePredictionAction(match.id, h, a);
        if (res.ok) {
          setSave("saved");
          setError(null);
        } else {
          setSave("error");
          setError(res.error);
        }
      });
    }, 650);
  }

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const winnerHome =
    finished && match.homeScore !== null && match.awayScore !== null
      ? match.homeScore > match.awayScore ||
        (match.homeScore === match.awayScore && !!match.pens && pensWinner(match.pens) === "home")
      : null;
  const winnerAway =
    finished && match.homeScore !== null && match.awayScore !== null
      ? match.awayScore > match.homeScore ||
        (match.homeScore === match.awayScore && !!match.pens && pensWinner(match.pens) === "away")
      : null;

  return (
    <Card as="article" className="animate-rise px-3.5 py-3">
      {/* linha de contexto */}
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span className="truncate text-[11px] font-medium uppercase tracking-wide text-text-faint">
          {match.stage === "GROUP" ? `Grupo ${match.group}` : STAGE_SHORT[match.stage]}
          <span className="mx-1.5 text-line-strong">·</span>
          {match.stadium}
        </span>
        {live ? (
          <LiveBadge />
        ) : finished ? (
          prediction?.points != null ? (
            <PointsBadge points={prediction.points} />
          ) : (
            <StatusChip>Encerrado</StatusChip>
          )
        ) : awaiting ? (
          <StatusChip tone="info">Em andamento</StatusChip>
        ) : (
          <span className="tnum text-[13px] font-bold text-text-dim">
            {formatKickoffTime(match.kickoffAt)}
          </span>
        )}
      </div>

      {/* linha principal */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <TeamSide name={match.home} code={match.homeCode} align="left" winner={winnerHome} />

        <div className="flex items-center justify-center px-1">
          {open ? (
            <div className="flex items-start gap-2">
              <ScoreStepper
                value={home}
                label={teamName(match.homeCode, match.home)}
                onChange={(v) => {
                  setHome(v);
                  scheduleSave(v, away);
                }}
              />
              <span className="mt-11 text-sm font-semibold text-text-faint">×</span>
              <ScoreStepper
                value={away}
                label={teamName(match.awayCode, match.away)}
                onChange={(v) => {
                  setAway(v);
                  scheduleSave(home, v);
                }}
              />
            </div>
          ) : finished || (live && match.homeScore !== null) ? (
            <div className="tnum flex items-baseline gap-2 text-[28px] font-extrabold leading-none">
              <span className={clsx(winnerHome === false && "text-text-dim")}>
                {match.homeScore}
              </span>
              <span className="text-lg font-bold text-text-faint">–</span>
              <span className={clsx(winnerAway === false && "text-text-dim")}>
                {match.awayScore}
              </span>
            </div>
          ) : (
            <div className="tnum text-xl font-bold text-text-faint">×</div>
          )}
        </div>

        <TeamSide name={match.away} code={match.awayCode} align="right" winner={winnerAway} />
      </div>

      {/* rodapé de estado */}
      <MatchFooter
        match={match}
        prediction={prediction}
        open={open}
        finished={finished}
        awaiting={awaiting}
        save={save}
        error={error}
        hasDraft={home !== null && away !== null}
      />
    </Card>
  );
}

function pensWinner(pens: string): "home" | "away" | null {
  const [h, a] = pens.split("-").map((n) => parseInt(n, 10));
  if (Number.isNaN(h) || Number.isNaN(a)) return null;
  return h > a ? "home" : a > h ? "away" : null;
}

function MatchFooter({
  match,
  prediction,
  open,
  finished,
  awaiting,
  save,
  error,
  hasDraft,
}: {
  match: Match;
  prediction?: Prediction | null;
  open: boolean;
  finished: boolean;
  awaiting: boolean;
  save: SaveState;
  error: string | null;
  hasDraft: boolean;
}) {
  const showPens = finished && match.pens;

  if (open) {
    return (
      <div className="mt-2 flex h-5 items-center justify-center text-[12px]">
        {save === "saving" && (
          <span className="flex items-center gap-1.5 text-text-faint">
            <span className="size-1.5 animate-pulse-live rounded-full bg-text-faint" />
            Salvando…
          </span>
        )}
        {save === "saved" && (
          <span className="flex animate-pop items-center gap-1 font-semibold text-brand">
            <CheckIcon className="size-3.5" /> Palpite salvo
          </span>
        )}
        {save === "error" && (
          <span className="font-medium text-live">{error}</span>
        )}
        {(save === "idle" || save === "dirty") && !hasDraft && (
          <span className="text-text-faint">Toque para dar seu palpite</span>
        )}
      </div>
    );
  }

  return (
    <div className="mt-2.5 flex min-h-5 items-center justify-center gap-2 text-[12px]">
      {showPens && (
        <span className="tnum font-medium text-text-dim">
          Pênaltis {match.pens}
        </span>
      )}
      {awaiting && !prediction && (
        <span className="text-text-faint">Aguardando resultado</span>
      )}
      {prediction ? (
        <span className="flex items-center gap-1.5 text-text-dim">
          {awaiting && <LockIcon className="size-3.5 text-text-faint" />}
          Seu palpite
          <span className="tnum font-bold text-text">
            {prediction.homeScore}–{prediction.awayScore}
          </span>
          {awaiting && <span className="text-text-faint">· aguardando resultado</span>}
        </span>
      ) : finished ? (
        <span className="text-text-faint">Você não palpitou neste jogo</span>
      ) : null}
    </div>
  );
}
