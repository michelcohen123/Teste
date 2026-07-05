import { clsx } from "clsx";

const SIZES = {
  sm: "size-5",
  md: "size-7",
  lg: "size-10",
  xl: "size-14",
} as const;

export type FlagSize = keyof typeof SIZES;

/**
 * Bandeira circular (padrão FotMob/Sofascore).
 * `code` null = vaga ainda indefinida no chaveamento → círculo neutro.
 */
export function Flag({
  code,
  size = "md",
  className,
}: {
  code: string | null;
  size?: FlagSize;
  className?: string;
}) {
  if (!code) {
    return (
      <span
        aria-hidden
        className={clsx(
          SIZES[size],
          "flag-round inline-flex shrink-0 items-center justify-center bg-surface-3 text-text-faint",
          className
        )}
      >
        <svg viewBox="0 0 24 24" className="size-[55%]" fill="currentColor">
          <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 2a8 8 0 0 1 4.9 1.7l-1.6 1.2-2.6-.8-2.8.9-1.5-1.4A8 8 0 0 1 12 4ZM4 12c0-1 .2-2 .6-2.9l2 1.9.7 3-1.7 1.9A8 8 0 0 1 4 12Zm8 8a8 8 0 0 1-4.6-1.5l1.8-2 3-.4 2.6 1.5-.6 2.2c-.7.2-1.4.2-2.2.2Zm4.9-1.7-.4-1.5 1.9-2.6 1.5-.3a8 8 0 0 1-3 4.4Zm.7-6.6-2.4.4-2-3 .8-2.3 2.5.8A8 8 0 0 1 20 11l-2.4.7Z" />
        </svg>
      </span>
    );
  }
  return (
    <span
      className={clsx(
        `fi fis fi-${code}`,
        SIZES[size],
        "flag-round inline-block shrink-0",
        className
      )}
      role="img"
      aria-label={code.toUpperCase()}
    />
  );
}
