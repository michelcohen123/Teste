import "server-only";
import { demoProvider } from "./demo";
import { supabaseProvider } from "./supabase";
import { isSupabaseConfigured, type DataProvider } from "./provider";

export const provider: DataProvider = isSupabaseConfigured()
  ? supabaseProvider
  : demoProvider;

export const DEMO_MODE = !isSupabaseConfigured();
export { DataError } from "./provider";
