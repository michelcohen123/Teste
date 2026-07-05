"use client";

import { useState, useTransition } from "react";
import { updateNameAction } from "@/app/actions";
import { CheckIcon } from "@/components/ui/icons";

export function NameEditor({ name }: { name: string }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(name);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function save() {
    if (pending || value.trim() === name) {
      setEditing(false);
      return;
    }
    startTransition(async () => {
      const res = await updateNameAction(value);
      if (res.ok) {
        setEditing(false);
        setError(null);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      } else {
        setError(res.error);
      }
    });
  }

  if (!editing) {
    return (
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-bold tracking-tight">{value}</h1>
        {saved ? (
          <span className="flex animate-pop items-center gap-1 text-[12px] font-bold text-brand">
            <CheckIcon className="size-4" />
          </span>
        ) : (
          <button
            type="button"
            onClick={() => setEditing(true)}
            aria-label="Editar nome"
            className="rounded-lg p-1.5 text-text-faint transition-colors hover:bg-surface-2 hover:text-text"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="size-4">
              <path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3Z" strokeLinejoin="round" />
              <path d="m13.5 6.5 3 3" />
            </svg>
          </button>
        )}
      </div>
    );
  }

  return (
    <form
      className="flex items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <input
        autoFocus
        value={value}
        maxLength={40}
        onChange={(e) => setValue(e.target.value)}
        className="h-10 w-48 rounded-full border border-line bg-surface-2 px-4 text-[15px] font-semibold outline-none focus:border-brand focus:ring-2 focus:ring-brand/25"
      />
      <button
        type="submit"
        disabled={pending}
        className="flex size-10 items-center justify-center rounded-full bg-brand text-on-brand transition-transform active:scale-95 disabled:opacity-40"
        aria-label="Salvar nome"
      >
        <CheckIcon className="size-5" />
      </button>
      {error && <span className="text-[12px] font-medium text-live">{error}</span>}
    </form>
  );
}
