export type Stage =
  | "GROUP"
  | "R32"
  | "R16"
  | "QF"
  | "SF"
  | "3RD"
  | "F";

export type MatchStatus = "scheduled" | "live" | "finished";

export interface Match {
  id: number; // número oficial FIFA do jogo (1–104)
  stage: Stage;
  group: string | null; // "A".."L" na fase de grupos
  kickoffAt: string; // ISO UTC
  stadium: string;
  city: string;
  /** nome do time; para vagas indefinidas do mata-mata, o placeholder do chaveamento (ex.: "Vencedor Jogo 89") */
  home: string;
  away: string;
  /** código flag-icons (ISO alpha-2, ex.: "br"); null quando a vaga ainda não está definida */
  homeCode: string | null;
  awayCode: string | null;
  status: MatchStatus;
  homeScore: number | null; // placar em 90min+prorrogação; null = aguardando resultado
  awayScore: number | null;
  pens: string | null; // "4-2" quando decidido nos pênaltis
}

export interface Prediction {
  matchId: number;
  homeScore: number;
  awayScore: number;
  points: number | null; // null enquanto o jogo não encerra
  updatedAt: string;
}

export interface Profile {
  id: string;
  name: string;
  avatarUrl: string | null;
  isAdmin?: boolean;
}

export interface RankingEntry {
  userId: string;
  name: string;
  avatarUrl: string | null;
  points: number;
  exactCount: number; // placares exatos (desempate)
  predictionsCount: number;
  position: number;
}

export interface Pool {
  id: string;
  name: string;
  code: string; // código de convite
  ownerId: string;
  membersCount: number;
  createdAt: string;
}

export const STAGE_LABEL: Record<Stage, string> = {
  GROUP: "Fase de grupos",
  R32: "16 avos de final",
  R16: "Oitavas de final",
  QF: "Quartas de final",
  SF: "Semifinal",
  "3RD": "Disputa de 3º lugar",
  F: "Final",
};

export const STAGE_SHORT: Record<Stage, string> = {
  GROUP: "Grupos",
  R32: "16 avos",
  R16: "Oitavas",
  QF: "Quartas",
  SF: "Semi",
  "3RD": "3º lugar",
  F: "Final",
};
