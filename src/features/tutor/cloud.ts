import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { parseConversationContext, type ConversationSummary, type StoredMessage, type TutorMode } from "./types";

/**
 * Tutor conversations in Supabase. Always called with the signed-in
 * user's client: RLS limits every query to the user's own rows.
 */

export async function listConversations(supabase: SupabaseClient, limit = 30): Promise<ConversationSummary[]> {
  const { data, error } = await supabase
    .from("tutor_conversations")
    .select("id, title, context, updated_at")
    .order("updated_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    id: row.id as string,
    title: row.title as string,
    updatedAt: row.updated_at as string,
    ...parseConversationContext(row.context),
  }));
}

export async function getConversationMessages(supabase: SupabaseClient, conversationId: string): Promise<StoredMessage[] | null> {
  const { data: conversation, error: convError } = await supabase
    .from("tutor_conversations")
    .select("id")
    .eq("id", conversationId)
    .maybeSingle();
  if (convError) throw new Error(convError.message);
  if (!conversation) return null;
  const { data, error } = await supabase
    .from("tutor_messages")
    .select("id, role, content, created_at")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    id: row.id as string,
    role: row.role as "user" | "assistant",
    content: row.content as string,
    createdAt: row.created_at as string,
  }));
}

export async function createConversation(
  supabase: SupabaseClient,
  { title, mode, lessonSlug }: { title: string; mode: TutorMode; lessonSlug: string | null },
): Promise<string> {
  const { data, error } = await supabase
    .from("tutor_conversations")
    .insert({ title, context: { mode, lessonSlug } })
    .select("id")
    .single();
  if (error || !data) throw new Error(error?.message ?? "Conversation was not created");
  return data.id as string;
}

/** Records the latest mode/lesson; the update also bumps updated_at (trigger). */
export async function touchConversation(
  supabase: SupabaseClient,
  conversationId: string,
  { mode, lessonSlug }: { mode: TutorMode; lessonSlug: string | null },
): Promise<void> {
  const { error } = await supabase.from("tutor_conversations").update({ context: { mode, lessonSlug } }).eq("id", conversationId);
  if (error) throw new Error(error.message);
}

export async function appendMessage(
  supabase: SupabaseClient,
  conversationId: string,
  role: "user" | "assistant",
  content: string,
): Promise<void> {
  const { error } = await supabase.from("tutor_messages").insert({ conversation_id: conversationId, role, content });
  if (error) throw new Error(error.message);
}

export async function deleteConversation(supabase: SupabaseClient, conversationId: string): Promise<boolean> {
  const { data, error } = await supabase.from("tutor_conversations").delete().eq("id", conversationId).select("id");
  if (error) throw new Error(error.message);
  return (data ?? []).length > 0;
}
