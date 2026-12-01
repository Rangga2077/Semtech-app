import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabasePublicEnv } from "./env";

/**
 * Refresh the Supabase auth cookie on each request so Server Components
 * see a valid session. A no-op in demo mode. Authorization itself is
 * enforced by RLS and server-side checks, not here.
 */
export async function refreshSupabaseSession(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request });
  const env = getSupabasePublicEnv();
  if (!env) return response;

  const supabase = createServerClient(env.url, env.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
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
