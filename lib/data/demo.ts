import "server-only";
import type { Match, Pool, Prediction, RankingEntry } from "@/lib/types";
import { scorePrediction } from "@/lib/scoring";
import { DataError, type DataProvider } from "./provider";
import {
  db,
  ensureUser,
  generatePoolCode,
  recomputeMatchPoints,
} from "./demo-store";
import { readDemoState, writeDemoState } from "./demo-cookie";

/**
 * Provider do MODO DEMO.
 *
 * Jogos/resultados: seed determinístico em memória (idêntico em qualquer
 * instância serverless). Estado do visitante (palpites, nome, bolões):
 * cookie httpOnly — sobrevive a cold starts e a múltiplas instâncias.
 * Bots ficam só em memória (também determinísticos).
 */

function matchIsOpen(m: Match): boolean {
  return m.status === "scheduled" && Date.now() < new Date(m.kickoffAt).getTime();
}

function pointsFor(m: Match | undefined, home: number, away: number): number | null {
  if (!m || m.status !== "finished" || m.homeScore === null || m.awayScore === null) {
    return null;
  }
  return scorePrediction(home, away, m.homeScore, m.awayScore);
}

async function cookiePredictions(): Promise<Prediction[]> {
  const state = await readDemoState();
  return Object.entries(state.preds).map(([id, [home, away, at]]) => {
    const matchId = Number(id);
    return {
      matchId,
      homeScore: home,
      awayScore: away,
      points: pointsFor(db.matches.get(matchId), home, away),
      updatedAt: at,
    };
  });
}

function rankingRows(userIds: Set<string> | null): RankingEntry[] {
  const acc = new Map<string, { points: number; exact: number; count: number }>();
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
  return [...acc.entries()].map(([userId, e]) => {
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
  });
}

function rankAndSort(rows: RankingEntry[]): RankingEntry[] {
  rows.sort(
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

/** linha de ranking do visitante atual, calculada a partir do cookie */
async function selfRow(userId: string): Promise<RankingEntry | null> {
  const state = await readDemoState();
  const preds = Object.entries(state.preds);
  if (preds.length === 0) return null;
  let points = 0;
  let exact = 0;
  for (const [id, [home, away]] of preds) {
    const p = pointsFor(db.matches.get(Number(id)), home, away);
    if (p !== null) {
      points += p;
      if (p === 5) exact += 1;
    }
  }
  return {
    userId,
    name: state.name ?? "Convidado",
    avatarUrl: null,
    points,
    exactCount: exact,
    predictionsCount: preds.length,
    position: 0,
  };
}

async function currentUid(): Promise<string | null> {
  const { cookies } = await import("next/headers");
  return (await cookies()).get("copa_demo_uid")?.value ?? null;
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
    const profile = ensureUser(userId);
    const state = await readDemoState();
    return { ...profile, name: state.name ?? profile.name };
  },

  async updateProfileName(userId, name) {
    const trimmed = name.trim().slice(0, 40);
    if (!trimmed) return;
    ensureUser(userId).name = trimmed;
    const state = await readDemoState();
    state.name = trimmed;
    await writeDemoState(state);
  },

  async getPredictions() {
    return cookiePredictions();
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
    const updatedAt = new Date().toISOString();
    const state = await readDemoState();
    state.preds[String(matchId)] = [homeScore, awayScore, updatedAt];
    await writeDemoState(state);
    return { matchId, homeScore, awayScore, points: null, updatedAt };
  },

  async getRanking(poolId) {
    const uid = await currentUid();

    if (!poolId) {
      const rows = rankingRows(null);
      const me = uid ? await selfRow(uid) : null;
      if (me) rows.push(me);
      return rankAndSort(rows);
    }

    const state = await readDemoState();
    const joined = state.pools.some((p) => p.id === poolId);
    const members = db.poolMembers.get(poolId);
    if (!members && !joined) return [];

    const rows = members ? rankingRows(members) : [];
    if (joined && uid) {
      const me = (await selfRow(uid)) ?? {
        userId: uid,
        name: state.name ?? "Convidado",
        avatarUrl: null,
        points: 0,
        exactCount: 0,
        predictionsCount: 0,
        position: 0,
      };
      rows.push(me);
    }
    return rankAndSort(rows);
  },

  async getPools() {
    const state = await readDemoState();
    return state.pools
      .map((p) => {
        const memory = db.poolMembers.get(p.id);
        return {
          id: p.id,
          name: p.name,
          code: p.code,
          ownerId: "",
          membersCount: (memory?.size ?? 0) + 1, // + o visitante
          createdAt: p.createdAt,
        } satisfies Pool;
      })
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  },

  async getPool(idOrCode, _userId) {
    void _userId; // o cookie já identifica o visitante
    const state = await readDemoState();
    const mine = state.pools.find(
      (p) => p.id === idOrCode || p.code.toUpperCase() === idOrCode.toUpperCase()
    );
    if (!mine) return null; // só membro vê o bolão
    const memory = db.poolMembers.get(mine.id);
    return {
      id: mine.id,
      name: mine.name,
      code: mine.code,
      ownerId: "",
      membersCount: (memory?.size ?? 0) + 1,
      createdAt: mine.createdAt,
    };
  },

  async createPool(userId, name) {
    const trimmed = name.trim();
    if (trimmed.length < 3 || trimmed.length > 40) {
      throw new DataError("Nome do bolão deve ter entre 3 e 40 caracteres");
    }
    ensureUser(userId);
    const pool = {
      id: `pool-${Date.now().toString(36)}`,
      name: trimmed,
      code: generatePoolCode(),
      createdAt: new Date().toISOString(),
    };
    const state = await readDemoState();
    state.pools.push(pool);
    await writeDemoState(state);
    return { ...pool, ownerId: userId, membersCount: 1 };
  },

  async joinPool(userId, code) {
    const normalized = code.trim().toUpperCase();
    ensureUser(userId);
    const state = await readDemoState();

    const already = state.pools.find((p) => p.code.toUpperCase() === normalized);
    if (already) {
      return { ...already, ownerId: "", membersCount: 1 };
    }
    // no demo, só os bolões do seed existem em todas as instâncias
    const seeded = [...db.pools.values()].find(
      (p) => p.code.toUpperCase() === normalized
    );
    if (!seeded) throw new DataError("Código de convite inválido");
    state.pools.push({
      id: seeded.id,
      name: seeded.name,
      code: seeded.code,
      createdAt: new Date().toISOString(),
    });
    await writeDemoState(state);
    const members = db.poolMembers.get(seeded.id);
    return { ...seeded, membersCount: (members?.size ?? 0) + 1 };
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
