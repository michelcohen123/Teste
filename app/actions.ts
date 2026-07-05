"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { provider, DataError } from "@/lib/data";
import { getUserId } from "@/lib/auth";
import type { MatchStatus } from "@/lib/types";

export type ActionResult<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; error: string };

function fail(e: unknown): { ok: false; error: string } {
  if (e instanceof DataError) return { ok: false, error: e.message };
  console.error(e);
  return { ok: false, error: "Algo deu errado. Tente de novo." };
}

export async function savePredictionAction(
  matchId: number,
  homeScore: number,
  awayScore: number
): Promise<ActionResult> {
  const userId = await getUserId();
  if (!userId) return { ok: false, error: "Entre para palpitar" };
  try {
    await provider.savePrediction(userId, matchId, homeScore, awayScore);
    revalidatePath("/");
    revalidatePath("/perfil");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function createPoolAction(
  name: string
): Promise<ActionResult<{ id: string; code: string }>> {
  const userId = await getUserId();
  if (!userId) return { ok: false, error: "Entre para criar um bolão" };
  try {
    const pool = await provider.createPool(userId, name);
    revalidatePath("/boloes");
    return { ok: true, data: { id: pool.id, code: pool.code } };
  } catch (e) {
    return fail(e);
  }
}

export async function joinPoolAction(
  code: string
): Promise<ActionResult<{ id: string }>> {
  const userId = await getUserId();
  if (!userId) return { ok: false, error: "Entre para participar" };
  try {
    const pool = await provider.joinPool(userId, code);
    revalidatePath("/boloes");
    return { ok: true, data: { id: pool.id } };
  } catch (e) {
    return fail(e);
  }
}

export async function updateNameAction(name: string): Promise<ActionResult> {
  const userId = await getUserId();
  if (!userId) return { ok: false, error: "Entre para editar o perfil" };
  const trimmed = name.trim();
  if (trimmed.length < 2) return { ok: false, error: "Nome muito curto" };
  try {
    await provider.updateProfileName(userId, trimmed);
    revalidatePath("/perfil");
    revalidatePath("/ranking");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function setMatchResultAction(
  matchId: number,
  input: {
    status: MatchStatus;
    homeScore: number | null;
    awayScore: number | null;
    pens?: string | null;
  }
): Promise<ActionResult> {
  const userId = await getUserId();
  if (!userId) return { ok: false, error: "Sem permissão" };
  const profile = await provider.getProfile(userId);
  if (!profile?.isAdmin) return { ok: false, error: "Sem permissão" };
  try {
    await provider.setMatchResult(userId, matchId, input);
    revalidatePath("/");
    revalidatePath("/ranking");
    revalidatePath("/admin");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function signOutAction() {
  const { isSupabaseConfigured } = await import("@/lib/data/provider");
  if (isSupabaseConfigured()) {
    const { createSupabaseServer } = await import("@/lib/supabase/server");
    const supabase = await createSupabaseServer();
    await supabase.auth.signOut();
  }
  redirect("/");
}
