"use client";

import { useActionState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { signInAction, signUpAction, type AuthFormState } from "@/lib/auth/actions";

export function AuthForm({ mode, next }: { mode: "sign-in" | "sign-up"; next?: string }) {
  const t = useTranslations("auth");
  const action = mode === "sign-in" ? signInAction : signUpAction;
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(action, {});

  if (state.confirmEmail) {
    return (
      <div role="status" className="space-y-3 rounded-lg border border-line bg-surface p-5">
        <MailCheck aria-hidden="true" className="h-6 w-6 text-success" strokeWidth={1.75} />
        <h1 className="text-lg font-semibold text-fg">{t("confirmEmailTitle")}</h1>
        <p className="text-sm leading-relaxed text-muted">{t("confirmEmailBody", { email: state.email ?? "" })}</p>
        <Link href="/login" className="inline-block text-sm text-accent underline-offset-4 hover:underline">
          {t("goToSignIn")}
        </Link>
      </div>
    );
  }

  const isSignIn = mode === "sign-in";
  return (
    <form action={formAction} className="space-y-4 rounded-lg border border-line bg-surface p-5" noValidate={false}>
      <div>
        <h1 className="text-lg font-semibold text-fg">{isSignIn ? t("signInTitle") : t("signUpTitle")}</h1>
        <p className="mt-1 text-sm text-muted">{isSignIn ? t("signInSubtitle") : t("signUpSubtitle")}</p>
      </div>

      {state.error ? (
        <p role="alert" className="rounded-md border border-danger/40 bg-danger-soft px-3 py-2 text-sm text-danger">
          {t(`errors.${state.error}`)}
        </p>
      ) : null}

      {next ? <input type="hidden" name="next" value={next} /> : null}
      {!isSignIn ? <Field label={t("displayName")} hint={t("optional")} name="displayName" autoComplete="nickname" maxLength={80} /> : null}
      <Field label={t("email")} name="email" type="email" autoComplete="email" required defaultValue={state.email} maxLength={254} />
      <Field
        label={t("password")}
        name="password"
        type="password"
        autoComplete={isSignIn ? "current-password" : "new-password"}
        required
        minLength={isSignIn ? undefined : 8}
        maxLength={128}
        hint={isSignIn ? undefined : t("passwordHint")}
      />

      <Button type="submit" variant="primary" className="w-full justify-center" disabled={pending}>
        {pending ? t("working") : isSignIn ? t("signIn") : t("signUp")}
      </Button>

      <p className="text-center text-sm text-muted">
        {isSignIn ? t("noAccount") : t("haveAccount")}{" "}
        <Link href={isSignIn ? "/register" : "/login"} className="text-accent underline-offset-4 hover:underline">
          {isSignIn ? t("signUp") : t("signIn")}
        </Link>
      </p>
    </form>
  );
}
