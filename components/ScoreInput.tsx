"use client";

import { clsx } from "clsx";
import { useRef } from "react";

/**
 * Stepper de placar: toque em ▲/▼ ou digite direto.
 * Otimizado para palpite em < 5s no mobile.
 */
export function ScoreStepper({
  value,
  onChange,
  label,
  disabled,
}: {
  value: number | null;
  onChange: (v: number) => void;
  label: string;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  function bump(delta: number) {
    const next = Math.min(20, Math.max(0, (value ?? 0) + delta));
    onChange(next);
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <button
        type="button"
        aria-label={`Aumentar gols ${label}`}
        disabled={disabled}
        onClick={() => bump(1)}
        className="flex h-7 w-11 items-center justify-center rounded-lg text-text-faint transition-colors duration-100 hover:bg-surface-3 hover:text-brand active:bg-brand/15 active:text-brand disabled:opacity-30"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} className="size-4">
          <path d="m6 14 6-6 6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <input
        ref={inputRef}
        type="number"
        inputMode="numeric"
        min={0}
        max={20}
        aria-label={`Gols ${label}`}
        disabled={disabled}
        value={value ?? ""}
        placeholder="–"
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          const raw = e.target.value;
          if (raw === "") return;
          const n = Math.min(20, Math.max(0, parseInt(raw.slice(-2), 10) || 0));
          onChange(n);
        }}
        className={clsx(
          "tnum h-12 w-11 rounded-xl border text-center text-2xl font-bold outline-none transition-all duration-150",
          value === null
            ? "border-line-strong border-dashed bg-surface-2 text-text-faint"
            : "border-line bg-surface-2 text-text",
          "focus:border-brand focus:ring-2 focus:ring-brand/25",
          disabled && "opacity-40"
        )}
      />
      <button
        type="button"
        aria-label={`Diminuir gols ${label}`}
        disabled={disabled || (value ?? 0) <= 0}
        onClick={() => bump(-1)}
        className="flex h-7 w-11 items-center justify-center rounded-lg text-text-faint transition-colors duration-100 hover:bg-surface-3 hover:text-brand active:bg-brand/15 active:text-brand disabled:opacity-30"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} className="size-4">
          <path d="m6 10 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}
