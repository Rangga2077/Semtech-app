import "server-only";
import { getProgressMode, type SessionUser } from "@/lib/auth/session";
import { tutorDemoEnabled } from "./demo-flag";

/**
 * Who may use the tutor on this request:
 * - cloud: signed in; conversations are saved to the account (RLS).
 * - device: Supabase is not configured and TUTOR_DEMO_MODE=on was set
 *   explicitly; conversations stay in this browser.
 * - signed-out: Supabase is configured but nobody is signed in.
 * - disabled: demo mode without the opt-in flag.
 */
export type TutorAccess =
  | { kind: "cloud"; user: SessionUser }
  | { kind: "device" }
  | { kind: "signed-out" }
  | { kind: "disabled" };

export async function getTutorAccess(): Promise<TutorAccess> {
  const { mode, user } = await getProgressMode();
  if (mode === "cloud" && user) return { kind: "cloud", user };
  if (mode === "device") return tutorDemoEnabled() ? { kind: "device" } : { kind: "disabled" };
  return { kind: "signed-out" };
}

export function canUseTutor(access: TutorAccess): access is Extract<TutorAccess, { kind: "cloud" | "device" }> {
  return access.kind === "cloud" || access.kind === "device";
}
