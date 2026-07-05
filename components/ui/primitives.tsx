import { clsx } from "clsx";
import type { ReactNode } from "react";

/* ------------------------------------------------------------------ */
/* Card                                                                */
/* ------------------------------------------------------------------ */
export function Card({
  children,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "article" | "li";
}) {
  return (
    <Tag
      className={clsx(
        "rounded-card border border-line bg-surface shadow-card",
        className
      )}
    >
      {children}
    </Tag>
  );
}

/* ------------------------------------------------------------------ */
/* Status / points badges                                              */
/* ------------------------------------------------------------------ */
export function LiveBadge({ minute }: { minute?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-live/12 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-live">
      <span className="size-1.5 rounded-full bg-live animate-pulse-live" />
      {minute ?? "Ao vivo"}
    </span>
  );
}

export function StatusChip({
  children,
  tone = "dim",
}: {
  children: ReactNode;
  tone?: "dim" | "brand" | "gold" | "live" | "info";
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide",
        tone === "dim" && "bg-surface-3 text-text-dim",
        tone === "brand" && "bg-brand/12 text-brand",
        tone === "gold" && "bg-gold/12 text-gold",
        tone === "live" && "bg-live/12 text-live",
        tone === "info" && "bg-info/12 text-info"
      )}
    >
      {children}
    </span>
  );
}

const TIER_TONE = {
  exact: "bg-gold/15 text-gold",
  diff: "bg-brand/15 text-brand",
  winner: "bg-info/15 text-info",
  miss: "bg-surface-3 text-text-faint",
} as const;

export function PointsBadge({
  points,
  className,
}: {
  points: number;
  className?: string;
}) {
  const tier =
    points >= 5 ? "exact" : points === 3 ? "diff" : points === 2 ? "winner" : "miss";
  return (
    <span
      className={clsx(
        "tnum inline-flex min-w-9 items-center justify-center rounded-full px-2 py-0.5 text-xs font-bold",
        TIER_TONE[tier],
        className
      )}
    >
      +{points}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Avatar                                                              */
/* ------------------------------------------------------------------ */
const AVATAR_SIZES = {
  sm: "size-7 text-[11px]",
  md: "size-9 text-xs",
  lg: "size-12 text-sm",
  xl: "size-20 text-xl",
} as const;

const AVATAR_HUES = [
  "bg-[#1d4ed8]/30 text-[#93b4ff]",
  "bg-[#0e7490]/30 text-[#7dd7ee]",
  "bg-[#7c3aed]/30 text-[#c3a5ff]",
  "bg-[#b45309]/30 text-[#ffce8a]",
  "bg-[#be123c]/30 text-[#ff9cb0]",
  "bg-brand-deep text-brand",
] as const;

export function Avatar({
  name,
  src,
  size = "md",
  className,
}: {
  name: string;
  src?: string | null;
  size?: keyof typeof AVATAR_SIZES;
  className?: string;
}) {
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const hue =
    AVATAR_HUES[
      Math.abs([...name].reduce((a, c) => a + c.charCodeAt(0), 0)) %
        AVATAR_HUES.length
    ];
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name}
        className={clsx(
          AVATAR_SIZES[size].split(" ")[0],
          "shrink-0 rounded-full object-cover ring-1 ring-line-strong",
          className
        )}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={clsx(
        AVATAR_SIZES[size],
        hue,
        "inline-flex shrink-0 items-center justify-center rounded-full font-bold",
        className
      )}
    >
      {initials || "?"}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Skeletons (nunca spinner genérico)                                  */
/* ------------------------------------------------------------------ */
export function Skeleton({ className }: { className?: string }) {
  return <div className={clsx("skeleton rounded-lg", className)} />;
}

export function MatchCardSkeleton() {
  return (
    <div className="rounded-card border border-line bg-surface p-4">
      <div className="mb-3 flex items-center justify-between">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-12" />
      </div>
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-1 items-center gap-2.5">
          <Skeleton className="size-7 rounded-full" />
          <Skeleton className="h-4 w-16" />
        </div>
        <Skeleton className="h-8 w-20 rounded-xl" />
        <div className="flex flex-1 items-center justify-end gap-2.5">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="size-7 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function RankingRowSkeleton() {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <Skeleton className="h-4 w-6" />
      <Skeleton className="size-9 rounded-full" />
      <Skeleton className="h-4 flex-1 max-w-40" />
      <Skeleton className="h-5 w-10" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Empty state (estados vazios desenhados)                             */
/* ------------------------------------------------------------------ */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        "flex flex-col items-center rounded-card border border-dashed border-line-strong bg-surface/50 px-6 py-10 text-center",
        className
      )}
    >
      <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-surface-3 text-text-dim [&>svg]:size-7">
        {icon}
      </div>
      <h3 className="text-[15px] font-semibold text-text">{title}</h3>
      <p className="mt-1 max-w-64 text-[13px] leading-relaxed text-text-dim">
        {description}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Button                                                              */
/* ------------------------------------------------------------------ */
export function buttonClasses(
  variant: "primary" | "secondary" | "ghost" | "danger" = "primary",
  size: "sm" | "md" | "lg" = "md"
) {
  return clsx(
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-150",
    "active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
    size === "sm" && "h-8 px-3.5 text-[13px]",
    size === "md" && "h-10 px-5 text-sm",
    size === "lg" && "h-12 px-6 text-[15px]",
    variant === "primary" && "bg-brand text-on-brand hover:bg-brand-strong",
    variant === "secondary" &&
      "border border-line-strong bg-surface-2 text-text hover:bg-surface-3",
    variant === "ghost" && "text-text-dim hover:bg-surface-2 hover:text-text",
    variant === "danger" && "bg-live/12 text-live hover:bg-live/20"
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}) {
  return (
    <button
      className={clsx(buttonClasses(variant, size), className)}
      {...props}
    />
  );
}
