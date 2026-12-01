import "server-only";
import { cache } from "react";
import { getServerSupabase } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export interface SessionUser {
  id: string;
  email: string | null;
}

/**
 * The signed-in user for this request, verified from the session JWT, or
 * null (signed out, demo mode or Supabase unreachable). Cached per request.
 */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const supabase = await getServerSupabase();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.auth.getClaims();
    if (error || !data?.claims?.sub) return null;
    const email = typeof data.claims.email === "string" ? data.claims.email : null;
    return { id: data.claims.sub, email };
  } catch {
    return null;
  }
});

export type ProgressMode = "cloud" | "device" | "signed-out";

/** Where learner data lives for this request. */
export async function getProgressMode(): Promise<{ mode: ProgressMode; user: SessionUser | null }> {
  if (!isSupabaseConfigured()) return { mode: "device", user: null };
  const user = await getCurrentUser();
  return { mode: user ? "cloud" : "signed-out", user };
}
