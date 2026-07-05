import "server-only";
import { cookies } from "next/headers";
import { createSupabaseServer } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/data/provider";
import { provider } from "@/lib/data";
import type { Profile } from "@/lib/types";

export const DEMO_COOKIE = "copa_demo_uid";

/** id do usuário logado (Supabase) ou visitante demo (cookie); null se deslogado */
export async function getUserId(): Promise<string | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user?.id ?? null;
  }
  const store = await cookies();
  return store.get(DEMO_COOKIE)?.value ?? null;
}

export async function getCurrentProfile(): Promise<Profile | null> {
  const id = await getUserId();
  if (!id) return null;
  return provider.getProfile(id);
}
