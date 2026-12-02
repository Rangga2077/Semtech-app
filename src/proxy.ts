import type { NextRequest } from "next/server";
import { buildCsp, createNonce } from "@/lib/security/csp";
import { refreshSupabaseSession } from "@/lib/supabase/proxy-session";

/**
 * Runs before every page and API request: sets a per-request
 * Content-Security-Policy nonce (Next reads it from the request header and
 * applies it to its scripts) and refreshes the Supabase session cookie.
 */
export async function proxy(request: NextRequest) {
  const csp = buildCsp({ nonce: createNonce(), dev: process.env.NODE_ENV === "development", supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL });
  const response = await refreshSupabaseSession(request, { "content-security-policy": csp });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  // Skip static assets, image optimisation and the service worker. Prefetches stay included:
  // they render the academy layout, which needs a refreshed session.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icons/|manifest.webmanifest|sw\\.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
