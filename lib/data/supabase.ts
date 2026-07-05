import "server-only";
import type {
  Match,
  Pool,
  Prediction,
  Profile,
  RankingEntry,
} from "@/lib/types";
import { createSupabaseServer } from "@/lib/supabase/server";
import { DataError, type DataProvider } from "./provider";

/* eslint-disable @typescript-eslint/no-explicit-any */

function rowToMatch(r: any): Match {
  return {
    id: r.id,
    stage: r.stage,
    group: r.group_name,
    kickoffAt: r.kickoff_at,
    stadium: r.stadium,
    city: r.city,
    home: r.home,
    away: r.away,
    homeCode: r.home_code,
    awayCode: r.away_code,
    status: r.status,
    homeScore: r.home_score,
    awayScore: r.away_score,
    pens: r.pens,
  };
}

function rowToPool(r: any, membersCount = 0): Pool {
  return {
    id: r.id,
    name: r.name,
    code: r.code,
    ownerId: r.owner_id,
    membersCount,
    createdAt: r.created_at,
  };
}

export const supabaseProvider: DataProvider = {
  async getMatches() {
    const supabase = await createSupabaseServer();
    const { data, error } = await supabase
      .from("matches")
      .select("*")
      .order("kickoff_at")
      .order("id");
    if (error) throw new DataError(error.message);
    return (data ?? []).map(rowToMatch);
  },

  async getMatch(id) {
    const supabase = await createSupabaseServer();
    const { data } = await supabase
      .from("matches")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    return data ? rowToMatch(data) : null;
  },

  async getProfile(userId) {
    const supabase = await createSupabaseServer();
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();
    if (!data) return null;
    return {
      id: data.id,
      name: data.name,
      avatarUrl: data.avatar_url,
      isAdmin: data.is_admin,
    } satisfies Profile;
  },

  async updateProfileName(userId, name) {
    const supabase = await createSupabaseServer();
    const { error } = await supabase
      .from("profiles")
      .update({ name: name.trim().slice(0, 40) })
      .eq("id", userId);
    if (error) throw new DataError(error.message);
  },

  async getPredictions(userId) {
    const supabase = await createSupabaseServer();
    const { data, error } = await supabase
      .from("predictions")
      .select("match_id, home_score, away_score, points, updated_at")
      .eq("user_id", userId);
    if (error) throw new DataError(error.message);
    return (data ?? []).map(
      (r: any): Prediction => ({
        matchId: r.match_id,
        homeScore: r.home_score,
        awayScore: r.away_score,
        points: r.points,
        updatedAt: r.updated_at,
      })
    );
  },

  async savePrediction(userId, matchId, homeScore, awayScore) {
    const supabase = await createSupabaseServer();
    const { data, error } = await supabase
      .from("predictions")
      .upsert(
        {
          user_id: userId,
          match_id: matchId,
          home_score: homeScore,
          away_score: awayScore,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,match_id" }
      )
      .select()
      .single();
    if (error) {
      // violação de RLS = jogo já começou
      throw new DataError(
        error.code === "42501"
          ? "Palpites encerrados para este jogo"
          : error.message
      );
    }
    return {
      matchId: data.match_id,
      homeScore: data.home_score,
      awayScore: data.away_score,
      points: data.points,
      updatedAt: data.updated_at,
    };
  },

  async getRanking(poolId) {
    const supabase = await createSupabaseServer();
    const { data, error } = await supabase.rpc("get_ranking", {
      p_pool_id: poolId ?? null,
    });
    if (error) throw new DataError(error.message);
    return (data ?? []).map(
      (r: any): RankingEntry => ({
        userId: r.user_id,
        name: r.name,
        avatarUrl: r.avatar_url,
        points: Number(r.points),
        exactCount: Number(r.exact_count),
        predictionsCount: Number(r.predictions_count),
        position: Number(r.position),
      })
    );
  },

  async getPools(userId) {
    const supabase = await createSupabaseServer();
    const { data, error } = await supabase
      .from("pools")
      .select("*, pool_members(count)")
      .order("created_at");
    if (error) throw new DataError(error.message);
    void userId; // RLS já restringe aos bolões do usuário
    return (data ?? []).map((r: any) =>
      rowToPool(r, r.pool_members?.[0]?.count ?? 0)
    );
  },

  async getPool(idOrCode, _userId) {
    void _userId; // RLS já restringe a membros
    const supabase = await createSupabaseServer();
    const { data } = await supabase
      .from("pools")
      .select("*, pool_members(count)")
      .or(`id.eq.${idOrCode},code.eq.${idOrCode}`)
      .maybeSingle();
    return data ? rowToPool(data, data.pool_members?.[0]?.count ?? 0) : null;
  },

  async createPool(userId, name) {
    const supabase = await createSupabaseServer();
    const { data, error } = await supabase
      .rpc("create_pool", { p_name: name.trim() })
      .single();
    if (error) throw new DataError(error.message);
    return {
      id: (data as any).pool_id,
      name: name.trim(),
      code: (data as any).code,
      ownerId: userId,
      membersCount: 1,
      createdAt: new Date().toISOString(),
    };
  },

  async joinPool(_userId, code) {
    const supabase = await createSupabaseServer();
    const { data, error } = await supabase.rpc("join_pool", {
      p_code: code.trim(),
    });
    if (error) throw new DataError("Código de convite inválido");
    const pool = await this.getPool(data as string, _userId);
    if (!pool) throw new DataError("Código de convite inválido");
    return pool;
  },

  async setMatchResult(_userId, matchId, input) {
    const supabase = await createSupabaseServer();
    const { data, error } = await supabase
      .from("matches")
      .update({
        status: input.status,
        home_score: input.homeScore,
        away_score: input.awayScore,
        pens: input.pens ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", matchId)
      .select()
      .single();
    if (error) throw new DataError(error.message);
    return rowToMatch(data);
  },
};
