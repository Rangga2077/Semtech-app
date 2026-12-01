import { z } from "zod";

const publicEnvSchema = z.object({
  url: z.url({ protocol: /^https?$/ }),
  publishableKey: z.string().min(20),
});

export type SupabasePublicEnv = z.infer<typeof publicEnvSchema>;

/**
 * Public Supabase settings, or null when they are missing or malformed.
 * Null puts the app in demo mode: everything still renders and data stays
 * on the device. The NEXT_PUBLIC_ names must be read literally so Next can
 * inline them into browser bundles.
 */
export function getSupabasePublicEnv(): SupabasePublicEnv | null {
  const parsed = publicEnvSchema.safeParse({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    publishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
  return parsed.success ? parsed.data : null;
}

export function isSupabaseConfigured(): boolean {
  return getSupabasePublicEnv() !== null;
}
