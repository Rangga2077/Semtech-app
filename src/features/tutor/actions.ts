"use server";

import { z } from "zod";
import { getServerSupabase } from "@/lib/supabase/server";
import { getTutorAccess } from "./access";
import { deleteConversation, getConversationMessages, listConversations } from "./cloud";
import type { ConversationSummary, StoredMessage } from "./types";

/** Cloud conversation actions. Device-mode conversations never reach the server. */

type Result<T> = { ok: true; data: T } | { ok: false; error: "unauthorized" | "not-found" | "failed" };

const idSchema = z.uuid();

async function cloudClient() {
  const access = await getTutorAccess();
  if (access.kind !== "cloud") return null;
  return getServerSupabase();
}

export async function listConversationsAction(): Promise<Result<ConversationSummary[]>> {
  const supabase = await cloudClient();
  if (!supabase) return { ok: false, error: "unauthorized" };
  try {
    return { ok: true, data: await listConversations(supabase) };
  } catch {
    return { ok: false, error: "failed" };
  }
}

export async function loadConversationAction(id: string): Promise<Result<StoredMessage[]>> {
  if (!idSchema.safeParse(id).success) return { ok: false, error: "not-found" };
  const supabase = await cloudClient();
  if (!supabase) return { ok: false, error: "unauthorized" };
  try {
    const messages = await getConversationMessages(supabase, id);
    return messages ? { ok: true, data: messages } : { ok: false, error: "not-found" };
  } catch {
    return { ok: false, error: "failed" };
  }
}

export async function deleteConversationAction(id: string): Promise<Result<null>> {
  if (!idSchema.safeParse(id).success) return { ok: false, error: "not-found" };
  const supabase = await cloudClient();
  if (!supabase) return { ok: false, error: "unauthorized" };
  try {
    return (await deleteConversation(supabase, id)) ? { ok: true, data: null } : { ok: false, error: "not-found" };
  } catch {
    return { ok: false, error: "failed" };
  }
}
