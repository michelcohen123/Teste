import { clsx } from "clsx";

type IconProps = { className?: string; strokeWidth?: number };

function base(className?: string) {
  return clsx("size-6", className);
}

export function BallIcon({ className, strokeWidth = 1.8 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} className={base(className)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.2 8.2 10l1.5 4.4h4.6L15.8 10 12 7.2Z" strokeLinejoin="round" />
      <path d="M12 3v4.2M8.2 10 4 8.8m5.7 5.6-2.5 3.7m7.1-3.7 2.5 3.7M15.8 10 20 8.8" strokeLinejoin="round" />
    </svg>
  );
}

export function TrophyIcon({ className, strokeWidth = 1.8 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} className={base(className)}>
      <path d="M8 4h8v6a4 4 0 0 1-8 0V4Z" strokeLinejoin="round" />
      <path d="M8 5H4.5v1.5A3.5 3.5 0 0 0 8 10M16 5h3.5v1.5A3.5 3.5 0 0 1 16 10" strokeLinejoin="round" />
      <path d="M12 14v3m-3.5 3.5h7M9.5 20.5 10 17h4l.5 3.5" strokeLinejoin="round" />
    </svg>
  );
}

export function UsersIcon({ className, strokeWidth = 1.8 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} className={base(className)}>
      <circle cx="9" cy="8.5" r="3.2" />
      <path d="M3.5 19.5c.6-3 2.8-4.8 5.5-4.8s4.9 1.8 5.5 4.8" strokeLinecap="round" />
      <path d="M15.5 5.8a3.2 3.2 0 0 1 0 5.9M17.6 15c1.6.7 2.6 2.2 2.9 4.1" strokeLinecap="round" />
    </svg>
  );
}

export function UserIcon({ className, strokeWidth = 1.8 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} className={base(className)}>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M4.8 20c.8-3.6 3.6-5.6 7.2-5.6s6.4 2 7.2 5.6" strokeLinecap="round" />
    </svg>
  );
}

export function PlusIcon({ className, strokeWidth = 2 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} className={base(className)}>
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
    </svg>
  );
}

export function MinusIcon({ className, strokeWidth = 2 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} className={base(className)}>
      <path d="M5 12h14" strokeLinecap="round" />
    </svg>
  );
}

export function CheckIcon({ className, strokeWidth = 2.2 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} className={base(className)}>
      <path d="m5 13 4.2 4.2L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function LockIcon({ className, strokeWidth = 1.8 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} className={base(className)}>
      <rect x="5" y="10.5" width="14" height="9" rx="2.2" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </svg>
  );
}

export function CopyIcon({ className, strokeWidth = 1.8 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} className={base(className)}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 14.5A1.5 1.5 0 0 1 3.5 13V5.5A1.5 1.5 0 0 1 5 4h7.5A1.5 1.5 0 0 1 14 5.5" />
    </svg>
  );
}

export function ChevronRightIcon({ className, strokeWidth = 2 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} className={base(className)}>
      <path d="m9 5 7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ArrowUpIcon({ className, strokeWidth = 2 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} className={base(className)}>
      <path d="M12 19V5m-6 6 6-6 6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ShieldIcon({ className, strokeWidth = 1.8 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} className={base(className)}>
      <path d="M12 3.5 5 6v5.5c0 4.3 2.9 7.6 7 9 4.1-1.4 7-4.7 7-9V6l-7-2.5Z" strokeLinejoin="round" />
    </svg>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={base(className)}>
      <rect x="1" y="1" width="30" height="30" rx="9" fill="var(--color-brand)" />
      <path
        d="M16 7.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Zm0 3.6 3.2 2.3-1.2 3.8h-4l-1.2-3.8L16 11.1Z"
        fill="var(--color-on-brand)"
      />
    </svg>
  );
}
