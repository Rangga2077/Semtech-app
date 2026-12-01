import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabasePublicEnv } from "./env";

let browserClient: SupabaseClient | null = null;

/**
 * Browser Supabase client (publishable key only, RLS applies to every
 * query). Returns null in demo mode.
 */
export function getBrowserSupabase(): SupabaseClient | null {
  const env = getSupabasePublicEnv();
  if (!env) return null;
  browserClient ??= createBrowserClient(env.url, env.publishableKey);
  return browserClient;
}
