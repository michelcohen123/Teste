import "server-only";
import { cookies } from "next/headers";

/**
 * Persistência do MODO DEMO por cookie.
 *
 * Em serverless (Vercel) a memória do processo não sobrevive entre
 * requisições, então o estado do visitante — palpites, nome e bolões —
 * vive num cookie httpOnly (~1–2 KB). Zero infraestrutura, zero custo.
 * Os jogos/resultados continuam vindo do seed determinístico.
 */
const COOKIE = "copa_demo_state";

export interface DemoPool {
  id: string;
  name: string;
  code: string;
  createdAt: string;
}

export interface DemoState {
  name?: string;
  /** matchId -> [gols casa, gols fora, ISO de atualização] */
  preds: Record<string, [number, number, string]>;
  /** bolões que o visitante criou ou entrou */
  pools: DemoPool[];
}

const EMPTY: DemoState = { preds: {}, pools: [] };

export async function readDemoState(): Promise<DemoState> {
  try {
    const raw = (await cookies()).get(COOKIE)?.value;
    if (!raw) return structuredClone(EMPTY);
    const parsed = JSON.parse(raw) as Partial<DemoState>;
    return {
      name: typeof parsed.name === "string" ? parsed.name : undefined,
      preds: parsed.preds ?? {},
      pools: Array.isArray(parsed.pools) ? parsed.pools : [],
    };
  } catch {
    return structuredClone(EMPTY);
  }
}

/** só pode ser chamado de Server Actions / Route Handlers */
export async function writeDemoState(state: DemoState): Promise<void> {
  (await cookies()).set(COOKIE, JSON.stringify(state), {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 90,
    path: "/",
  });
}
