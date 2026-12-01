import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AuthForm } from "@/components/auth/auth-form";
import { CloudUnavailable } from "@/components/auth/cloud-unavailable";
import { getCurrentUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth");
  return { title: t("signUpTitle") };
}

export default async function RegisterPage() {
  if (!isSupabaseConfigured()) return <CloudUnavailable />;
  if (await getCurrentUser()) redirect("/dashboard");
  return <AuthForm mode="sign-up" />;
}
