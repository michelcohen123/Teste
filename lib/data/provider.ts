import "server-only";
import type {
  Match,
  MatchStatus,
  Pool,
  Prediction,
  Profile,
  RankingEntry,
} from "@/lib/types";

export class DataError extends Error {}

export interface DataProvider {
  getMatches(): Promise<Match[]>;
  getMatch(id: number): Promise<Match | null>;

  getProfile(userId: string): Promise<Profile | null>;
  updateProfileName(userId: string, name: string): Promise<void>;

  getPredictions(userId: string): Promise<Prediction[]>;
  /** grava/atualiza palpite; lança DataError se o jogo já começou */
  savePrediction(
    userId: string,
    matchId: number,
    homeScore: number,
    awayScore: number
  ): Promise<Prediction>;

  getRanking(poolId?: string | null): Promise<RankingEntry[]>;

  getPools(userId: string): Promise<Pool[]>;
  getPool(idOrCode: string, userId: string): Promise<Pool | null>;
  createPool(userId: string, name: string): Promise<Pool>;
  joinPool(userId: string, code: string): Promise<Pool>;

  /** painel admin: lançar resultado (nunca inventado — entrada manual) */
  setMatchResult(
    userId: string,
    matchId: number,
    input: {
      status: MatchStatus;
      homeScore: number | null;
      awayScore: number | null;
      pens?: string | null;
    }
  ): Promise<Match>;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
