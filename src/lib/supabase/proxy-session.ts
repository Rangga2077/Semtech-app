import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabasePublicEnv } from "./env";

/** Continue to the route with the (possibly updated) request headers plus `extra`. */
function forward(request: NextRequest, extra: Record<string, string>): NextResponse {
  const headers = new Headers(request.headers);
  for (const [name, value] of Object.entries(extra)) headers.set(name, value);
  return NextResponse.next({ request: { headers } });
}

/**
 * Refresh the Supabase auth cookie on each request so Server Components
 * see a valid session. A no-op in demo mode. Authorization itself is
 * enforced by RLS and server-side checks, not here. `extraRequestHeaders`
 * are passed on to the route (used for the CSP nonce).
 */
export async function refreshSupabaseSession(request: NextRequest, extraRequestHeaders: Record<string, string> = {}): Promise<NextResponse> {
  let response = forward(request, extraRequestHeaders);
  const env = getSupabasePublicEnv();
  if (!env) return response;

  const supabase = createServerClient(env.url, env.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        // Updating request.cookies rewrites the request's cookie header, which forward() copies.
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = forward(request, extraRequestHeaders);
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
      },
    },
  });

  try {
    // Validates the JWT and refreshes it if needed.
    await supabase.auth.getClaims();
  } catch {
    // Supabase unreachable: carry on; pages show the cloud as unreachable.
  }
  return response;
}
