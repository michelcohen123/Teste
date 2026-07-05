import "server-only";
import type {
  Match,
  MatchStatus,
  Pool,
  Prediction,
  Profile,
  RankingEntry,
} from "@/lib/types";
import { DataError, type DataProvider } from "./provider";
import {
  db,
  ensureUser,
  generatePoolCode,
  poolsOf,
  recomputeMatchPoints,
} from "./demo-store";

function matchIsOpen(m: Match): boolean {
  return m.status === "scheduled" && Date.now() < new Date(m.kickoffAt).getTime();
}

function rankingFor(userIds: Set<string> | null): RankingEntry[] {
  const acc = new Map<
    string,
    { points: number; exact: number; count: number }
  >();
  for (const p of db.predictions.values()) {
    if (userIds && !userIds.has(p.userId)) continue;
    const e = acc.get(p.userId) ?? { points: 0, exact: 0, count: 0 };
    e.count += 1;
    if (p.points !== null) {
      e.points += p.points;
      if (p.points === 5) e.exact += 1;
    }
    acc.set(p.userId, e);
  }
  if (userIds) for (const id of userIds) if (!acc.has(id)) acc.set(id, { points: 0, exact: 0, count: 0 });

  const rows = [...acc.entries()]
    .map(([userId, e]) => {
      const profile = db.profiles.get(userId);
      return {
        userId,
        name: profile?.name ?? "—",
        avatarUrl: profile?.avatarUrl ?? null,
        points: e.points,
        exactCount: e.exact,
        predictionsCount: e.count,
        position: 0,
      };
    })
    .sort(
      (a, b) =>
        b.points - a.points ||
        b.exactCount - a.exactCount ||
        a.name.localeCompare(b.name, "pt-BR")
    );
  let pos = 0;
  let prevKey = "";
  rows.forEach((r, i) => {
    const key = `${r.points}:${r.exactCount}`;
    if (key !== prevKey) {
      pos = i + 1;
      prevKey = key;
    }
    r.position = pos;
  });
  return rows;
}

export const demoProvider: DataProvider = {
  async getMatches() {
    return [...db.matches.values()].sort(
      (a, b) => a.kickoffAt.localeCompare(b.kickoffAt) || a.id - b.id
    );
  },

  async getMatch(id) {
    return db.matches.get(id) ?? null;
  },

  async getProfile(userId) {
    return ensureUser(userId);
  },

  async updateProfileName(userId, name) {
    const p = ensureUser(userId);
    p.name = name.trim().slice(0, 40) || p.name;
  },

  async getPredictions(userId) {
    const out: Prediction[] = [];
    for (const p of db.predictions.values()) {
      if (p.userId === userId) {
        out.push({ ...p });
      }
    }
    return out;
  },

  async savePrediction(userId, matchId, homeScore, awayScore) {
    const m = db.matches.get(matchId);
    if (!m) throw new DataError("Jogo não encontrado");
    if (!matchIsOpen(m)) throw new DataError("Palpites encerrados para este jogo");
    if (
      !Number.isInteger(homeScore) ||
      !Number.isInteger(awayScore) ||
      homeScore < 0 ||
      awayScore < 0 ||
      homeScore > 20 ||
      awayScore > 20
    ) {
      throw new DataError("Placar inválido");
    }
    ensureUser(userId);
    const pred = {
      userId,
      matchId,
      homeScore,
      awayScore,
      points: null,
      updatedAt: new Date().toISOString(),
    };
    db.predictions.set(`${userId}:${matchId}`, pred);
    return { ...pred };
  },

  async getRanking(poolId) {
    if (!poolId) return rankingFor(null);
    const members = db.poolMembers.get(poolId);
    if (!members) return [];
    return rankingFor(members);
  },

  async getPools(userId) {
    return poolsOf(userId);
  },

  async getPool(idOrCode, userId) {
    const byId = db.pools.get(idOrCode);
    const pool =
      byId ??
      [...db.pools.values()].find(
        (p) => p.code.toUpperCase() === idOrCode.toUpperCase()
      );
    if (!pool) return null;
    const members = db.poolMembers.get(pool.id);
    if (!members?.has(userId)) return null; // só membro vê o bolão
    return { ...pool, membersCount: members.size };
  },

  async createPool(userId, name) {
    const trimmed = name.trim();
    if (trimmed.length < 3 || trimmed.length > 40) {
      throw new DataError("Nome do bolão deve ter entre 3 e 40 caracteres");
    }
    ensureUser(userId);
    const id = `pool-${db.pools.size + 1}-${Date.now().toString(36)}`;
    const pool: Pool = {
      id,
      name: trimmed,
      code: generatePoolCode(),
      ownerId: userId,
      membersCount: 1,
      createdAt: new Date().toISOString(),
    };
    db.pools.set(id, pool);
    db.poolMembers.set(id, new Set([userId]));
    return pool;
  },

  async joinPool(userId, code) {
    const pool = [...db.pools.values()].find(
      (p) => p.code.toUpperCase() === code.trim().toUpperCase()
    );
    if (!pool) throw new DataError("Código de convite inválido");
    ensureUser(userId);
    const members = db.poolMembers.get(pool.id)!;
    members.add(userId);
    return { ...pool, membersCount: members.size };
  },

  async setMatchResult(_userId, matchId, input) {
    const m = db.matches.get(matchId);
    if (!m) throw new DataError("Jogo não encontrado");
    if (
      input.status === "finished" &&
      (input.homeScore === null || input.awayScore === null)
    ) {
      throw new DataError("Jogo encerrado precisa de placar");
    }
    m.status = input.status;
    m.homeScore = input.homeScore;
    m.awayScore = input.awayScore;
    m.pens = input.pens ?? null;
    recomputeMatchPoints(matchId);
    return { ...m };
  },
};
