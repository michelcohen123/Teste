import "server-only";
import seed from "@/data/wc2026.json";
import { scorePrediction } from "@/lib/scoring";
import type { Match, Pool, Prediction, Profile } from "@/lib/types";

/**
 * MODO DEMO — store em memória, usado quando as variáveis do Supabase não
 * estão configuradas. Permite rodar e avaliar o produto localmente.
 *
 * Os JOGOS e RESULTADOS vêm do seed real (data/wc2026.json) — nunca são
 * inventados. Os USUÁRIOS-BOT e seus palpites são fictícios e existem só
 * para dar vida ao ranking em modo demo.
 */

type StoredPrediction = Prediction & { userId: string };

interface DemoDB {
  matches: Map<number, Match>;
  profiles: Map<string, Profile>;
  predictions: Map<string, StoredPrediction>; // `${userId}:${matchId}`
  pools: Map<string, Pool>;
  poolMembers: Map<string, Set<string>>; // poolId -> userIds
}

// RNG determinístico para os palpites dos bots
function mulberry32(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BOT_NAMES = [
  "Marina Duarte",
  "Rafael Nunes",
  "Ana Clara",
  "Dudu Ferraz",
  "Camila Rocha",
  "Thiago Prado",
  "Bea Lemos",
  "Pedro Sales",
  "Luiza Braga",
  "Gustavo Reis",
  "Carol Viana",
  "Felipe Ramos",
  "Nina Castro",
  "João Otávio",
];

function sampleGoals(rand: () => number): number {
  const r = rand();
  if (r < 0.28) return 0;
  if (r < 0.62) return 1;
  if (r < 0.85) return 2;
  if (r < 0.96) return 3;
  return 4;
}

function buildDB(): DemoDB {
  const matches = new Map<number, Match>();
  for (const m of seed as Match[]) matches.set(m.id, { ...m });

  const profiles = new Map<string, Profile>();
  const predictions = new Map<string, StoredPrediction>();

  const rand = mulberry32(20260611);
  BOT_NAMES.forEach((name, i) => {
    const id = `bot-${i + 1}`;
    profiles.set(id, { id, name, avatarUrl: null });
    for (const m of matches.values()) {
      // bots palpitaram em ~88% dos jogos com times definidos
      if (!m.homeCode || !m.awayCode) continue;
      if (rand() > 0.88) continue;
      const home = sampleGoals(rand);
      const away = sampleGoals(rand);
      const points =
        m.status === "finished" && m.homeScore !== null && m.awayScore !== null
          ? scorePrediction(home, away, m.homeScore, m.awayScore)
          : null;
      predictions.set(`${id}:${m.id}`, {
        userId: id,
        matchId: m.id,
        homeScore: home,
        awayScore: away,
        points,
        updatedAt: new Date(
          new Date(m.kickoffAt).getTime() - 3600_000
        ).toISOString(),
      });
    }
  });

  // um bolão de exemplo, já com membros, para o fluxo "entrar com código"
  const pools = new Map<string, Pool>();
  const poolMembers = new Map<string, Set<string>>();
  const demoPool: Pool = {
    id: "pool-demo",
    name: "Resenha FC",
    code: "COPA-DEMO",
    ownerId: "bot-1",
    membersCount: 6,
    createdAt: "2026-06-01T12:00:00Z",
  };
  pools.set(demoPool.id, demoPool);
  poolMembers.set(
    demoPool.id,
    new Set(["bot-1", "bot-3", "bot-5", "bot-7", "bot-9", "bot-11"])
  );

  return { matches, profiles, predictions, pools, poolMembers };
}

// singleton por processo (sobrevive a HMR em dev via globalThis)
const g = globalThis as unknown as { __copaDemoDB?: DemoDB };
export const db: DemoDB = (g.__copaDemoDB ??= buildDB());

export function ensureUser(id: string, name = "Convidado"): Profile {
  let p = db.profiles.get(id);
  if (!p) {
    p = { id, name, avatarUrl: null, isAdmin: true };
    db.profiles.set(id, p);
  }
  return p;
}

export function poolsOf(userId: string): Pool[] {
  const out: Pool[] = [];
  for (const [poolId, members] of db.poolMembers) {
    if (members.has(userId)) {
      const pool = db.pools.get(poolId);
      if (pool) out.push({ ...pool, membersCount: members.size });
    }
  }
  return out.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function recomputeMatchPoints(matchId: number) {
  const m = db.matches.get(matchId);
  if (!m) return;
  for (const p of db.predictions.values()) {
    if (p.matchId !== matchId) continue;
    p.points =
      m.status === "finished" && m.homeScore !== null && m.awayScore !== null
        ? scorePrediction(p.homeScore, p.awayScore, m.homeScore, m.awayScore)
        : null;
  }
}

export function generatePoolCode(rand = Math.random): string {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += alphabet[Math.floor(rand() * alphabet.length)];
  }
  return `COPA-${code}`;
}
