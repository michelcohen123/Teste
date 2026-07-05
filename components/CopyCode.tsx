"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "@/components/ui/icons";

/** Código de convite com cópia em um toque + feedback animado */
export function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // fallback silencioso: seleção manual ainda é possível
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="group flex items-center gap-3 rounded-2xl border border-dashed border-line-strong bg-surface-2 px-5 py-3 transition-colors hover:border-brand/50"
      aria-label={`Copiar código ${code}`}
    >
      <span className="tnum font-mono text-lg font-bold tracking-[0.2em] text-text">
        {code}
      </span>
      {copied ? (
        <span className="flex animate-pop items-center gap-1 text-[12px] font-bold text-brand">
          <CheckIcon className="size-4" /> Copiado
        </span>
      ) : (
        <CopyIcon className="size-4 text-text-faint transition-colors group-hover:text-brand" />
      )}
    </button>
  );
}
