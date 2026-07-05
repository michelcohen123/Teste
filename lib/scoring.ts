/**
 * Motor de pontuação do bolão.
 *
 * Regras:
 *  - Placar exato ............................... 5 pontos
 *  - Vencedor certo + saldo de gols certo ....... 3 pontos
 *  - Só o vencedor certo (ou empate não exato) .. 2 pontos
 *  - Errou ...................................... 0 pontos
 *
 * A pontuação usa o placar do tempo regulamentar + prorrogação
 * (pênaltis não contam para o placar).
 */
export function scorePrediction(
  predHome: number,
  predAway: number,
  realHome: number,
  realAway: number
): number {
  if (predHome === realHome && predAway === realAway) return 5;

  const predSign = Math.sign(predHome - predAway);
  const realSign = Math.sign(realHome - realAway);
  if (predSign !== realSign) return 0;

  // empate sem placar exato vale 2 (nunca 3, apesar do saldo igual)
  if (realSign === 0) return 2;

  return predHome - predAway === realHome - realAway ? 3 : 2;
}

export type PointsTier = "exact" | "diff" | "winner" | "miss";

export function pointsTier(points: number): PointsTier {
  if (points >= 5) return "exact";
  if (points === 3) return "diff";
  if (points === 2) return "winner";
  return "miss";
}

export const TIER_LABEL: Record<PointsTier, string> = {
  exact: "Placar exato",
  diff: "Vencedor + saldo",
  winner: "Vencedor",
  miss: "Errou",
};
