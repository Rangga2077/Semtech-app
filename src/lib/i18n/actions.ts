"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/session";
import { getServerSupabase } from "@/lib/supabase/server";
import { LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE, locales } from "./config";

const localeSchema = z.enum(locales);

/**
 * Persist the interface language. Only the cookie changes, so progress,
 * drafts and any open simulator state are untouched; the caller refreshes
 * the server-rendered tree afterwards.
 */
export async function setLocaleAction(input: unknown): Promise<{ ok: boolean }> {
  const parsed = localeSchema.safeParse(input);
  if (!parsed.success) return { ok: false };

  (await cookies()).set(LOCALE_COOKIE, parsed.data, {
    path: "/",
    maxAge: LOCALE_COOKIE_MAX_AGE,
    sameSite: "lax",
    httpOnly: false,
  });

  // Signed in: remember the choice on the account too (RLS limits this to the user's own rows).
  const user = await getCurrentUser();
  const supabase = user ? await getServerSupabase() : null;
  if (user && supabase) {
    try {
      await Promise.all([
        supabase.from("profiles").update({ preferred_language: parsed.data }).eq("id", user.id),
        supabase.from("user_preferences").update({ preferred_language: parsed.data }).eq("user_id", user.id),
      ]);
    } catch {
      // The cookie already applies the language; the account copy can update next time.
    }
  }
  return { ok: true };
}
