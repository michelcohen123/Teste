const TZ = "America/Sao_Paulo";

export function formatKickoffTime(iso: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TZ,
  }).format(new Date(iso));
}

export function formatDayLabel(iso: string): string {
  const d = new Date(iso);
  const label = new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: TZ,
  }).format(d);
  return label.replace(/\./g, "").replace(/^\w/, (c) => c.toUpperCase());
}

export function formatFullDate(iso: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: TZ,
  }).format(new Date(iso));
}

/** chave YYYY-MM-DD no fuso de exibição, para agrupar jogos por dia */
export function dayKey(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: TZ,
  }).format(new Date(iso));
}

export function isToday(iso: string, now = new Date()): boolean {
  return dayKey(iso) === dayKey(now.toISOString());
}
