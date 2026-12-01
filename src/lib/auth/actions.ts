"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { getServerSupabase } from "@/lib/supabase/server";
import { safeRedirectPath } from "./redirect";
import { authErrorKey, signInSchema, signUpSchema, type AuthErrorKey } from "./validation";

export interface AuthFormState {
  error?: AuthErrorKey;
  /** Sign-up succeeded but the email must be confirmed first. */
  confirmEmail?: boolean;
  email?: string;
}

async function requestOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  // The laptop serves plain HTTP on the LAN / tailnet; a TLS proxy would set x-forwarded-proto.
  const proto = h.get("x-forwarded-proto") === "https" ? "https" : "http";
  return `${proto}://${host}`;
}

export async function signInAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = signInSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  const email = typeof formData.get("email") === "string" ? String(formData.get("email")) : undefined;
  if (!parsed.success) return { error: "invalidInput", email };

  const supabase = await getServerSupabase();
  if (!supabase) return { error: "notConfigured", email };

  try {
    const { error } = await supabase.auth.signInWithPassword(parsed.data);
    if (error) return { error: authErrorKey(error.code), email };
  } catch {
    return { error: "unavailable", email };
  }
  redirect(safeRedirectPath(formData.get("next")));
}

export async function signUpAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = signUpSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    displayName: formData.get("displayName") || undefined,
  });
  const email = typeof formData.get("email") === "string" ? String(formData.get("email")) : undefined;
  if (!parsed.success) {
    const passwordTooShort = parsed.error.issues.some((issue) => issue.path[0] === "password");
    return { error: passwordTooShort ? "weakPassword" : "invalidInput", email };
  }

  const supabase = await getServerSupabase();
  if (!supabase) return { error: "notConfigured", email };

  const locale = await getLocale();
  try {
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        emailRedirectTo: `${await requestOrigin()}/auth/callback`,
        data: { display_name: parsed.data.displayName ?? null, preferred_language: locale },
      },
    });
    if (error) return { error: authErrorKey(error.code), email };
    if (!data.session) return { confirmEmail: true, email };
  } catch {
    return { error: "unavailable", email };
  }
  redirect("/dashboard");
}

export async function signOutAction(): Promise<void> {
  const supabase = await getServerSupabase();
  if (supabase) {
    try {
      await supabase.auth.signOut();
    } catch {
      // Cookies are cleared locally even if the server call fails.
    }
  }
  redirect("/login");
}
