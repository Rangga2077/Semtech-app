import "server-only";
import { getSupabasePublicEnv } from "./env";

export type CloudStatus =
  | { state: "not-configured" }
  | { state: "reachable"; host: string }
  | { state: "unreachable"; host: string };

/** Ping Supabase Auth's public health endpoint. Never throws. */
export async function getCloudStatus(timeoutMs = 2500): Promise<CloudStatus> {
  const env = getSupabasePublicEnv();
  if (!env) return { state: "not-configured" };
  const host = new URL(env.url).host;

  try {
    const response = await fetch(`${env.url}/auth/v1/health`, {
      headers: { apikey: env.publishableKey },
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
    return response.ok ? { state: "reachable", host } : { state: "unreachable", host };
  } catch {
    return { state: "unreachable", host };
  }
}
