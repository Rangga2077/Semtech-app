import { getOllamaStatus } from "@/lib/ai/ollama-status";
import { canUseTutor, getTutorAccess } from "@/features/tutor/access";

/** GET /api/tutor/status: installed models for the "Check again" button. Same access rules as chat. */
export async function GET() {
  const access = await getTutorAccess();
  if (!canUseTutor(access)) {
    return Response.json({ error: access.kind === "disabled" ? "disabled" : "unauthorized" }, { status: access.kind === "disabled" ? 403 : 401 });
  }
  const status = await getOllamaStatus();
  return Response.json(status, { headers: { "cache-control": "no-store" } });
}
