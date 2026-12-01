/**
 * Without Supabase there is no sign-in, so anyone who can reach port 3000
 * could use the tutor. It therefore stays off in demo mode unless the
 * owner opts in with TUTOR_DEMO_MODE=on. Ignored once Supabase is set up.
 */
export function tutorDemoEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.TUTOR_DEMO_MODE?.trim().toLowerCase() === "on";
}
