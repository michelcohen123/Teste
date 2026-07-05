"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { clsx } from "clsx";
import { createPoolAction, joinPoolAction } from "@/app/actions";
import { Button } from "@/components/ui/primitives";
import { PlusIcon, UsersIcon } from "@/components/ui/icons";

type Mode = null | "create" | "join";

export function PoolActions() {
  const [mode, setMode] = useState<Mode>(null);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function submit() {
    if (pending) return;
    setError(null);
    startTransition(async () => {
      const res =
        mode === "create"
          ? await createPoolAction(value)
          : await joinPoolAction(value);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      router.push(`/boloes/${res.data!.id}`);
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            setMode(mode === "create" ? null : "create");
            setValue("");
            setError(null);
          }}
          className={clsx(
            "flex flex-col items-start gap-2 rounded-card border p-4 text-left transition-all duration-150 active:scale-[0.98]",
            mode === "create"
              ? "border-brand/60 bg-brand/8"
              : "border-line bg-surface hover:bg-surface-2"
          )}
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-brand/12 text-brand">
            <PlusIcon className="size-5" />
          </span>
          <span className="text-[14px] font-semibold leading-tight">
            Criar bolão
          </span>
          <span className="text-[12px] leading-snug text-text-dim">
            Você recebe um código para convidar os amigos
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMode(mode === "join" ? null : "join");
            setValue("");
            setError(null);
          }}
          className={clsx(
            "flex flex-col items-start gap-2 rounded-card border p-4 text-left transition-all duration-150 active:scale-[0.98]",
            mode === "join"
              ? "border-brand/60 bg-brand/8"
              : "border-line bg-surface hover:bg-surface-2"
          )}
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-info/12 text-info">
            <UsersIcon className="size-5" />
          </span>
          <span className="text-[14px] font-semibold leading-tight">
            Entrar com código
          </span>
          <span className="text-[12px] leading-snug text-text-dim">
            Recebeu um convite? Entre na disputa
          </span>
        </button>
      </div>

      {mode && (
        <form
          className="animate-rise flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <input
            autoFocus
            value={value}
            onChange={(e) =>
              setValue(mode === "join" ? e.target.value.toUpperCase() : e.target.value)
            }
            placeholder={mode === "create" ? "Nome do bolão" : "COPA-XXXX"}
            maxLength={mode === "create" ? 40 : 9}
            className={clsx(
              "h-11 flex-1 rounded-full border border-line bg-surface-2 px-4 text-[14px] font-medium outline-none transition-all",
              "placeholder:text-text-faint focus:border-brand focus:ring-2 focus:ring-brand/25",
              mode === "join" && "tnum font-mono tracking-widest"
            )}
          />
          <Button type="submit" disabled={pending || value.trim().length < 3}>
            {pending ? "…" : mode === "create" ? "Criar" : "Entrar"}
          </Button>
        </form>
      )}
      {error && (
        <p className="animate-rise text-[13px] font-medium text-live">{error}</p>
      )}
    </div>
  );
}
