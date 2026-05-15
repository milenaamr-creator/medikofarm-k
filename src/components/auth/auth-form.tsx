"use client";

import { useState, type FormEvent } from "react";
import { Mail, KeyRound, LogIn } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

type AuthFormProps = {
  locale: string;
  mode: "login" | "signup";
  nextPath?: string;
  isConfigured: boolean;
};

export function AuthForm({ locale, mode, nextPath, isConfigured }: AuthFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isConfigured) {
      setMessage("Supabase environment variables are not configured yet.");
      return;
    }

    setIsPending(true);
    setMessage(null);

    const supabase = createClient();
    const redirectTo = `${window.location.origin}${nextPath || `/${locale}/account`}`;
    const result =
      mode === "login"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({
            email,
            password,
            options: { emailRedirectTo: redirectTo },
          });

    setIsPending(false);

    if (result.error) {
      setMessage(result.error.message);
      return;
    }

    if (mode === "signup" && !result.data.session) {
      setMessage("Check your email to confirm your account.");
      return;
    }

    window.location.href = nextPath || `/${locale}/account`;
  }

  async function handleGoogle() {
    if (!isConfigured) {
      setMessage("Supabase environment variables are not configured yet.");
      return;
    }

    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}${nextPath || `/${locale}/account`}`,
      },
    });
  }

  return (
    <div className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block">
          <span className="text-sm font-semibold text-stone-700">Email</span>
          <span className="mt-2 flex items-center gap-2 rounded-md border border-stone-300 bg-white px-3">
            <Mail className="h-4 w-4 text-stone-400" aria-hidden />
            <input
              className="h-11 w-full outline-none"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
            />
          </span>
        </label>

        <label className="block">
          <span className="text-sm font-semibold text-stone-700">Password</span>
          <span className="mt-2 flex items-center gap-2 rounded-md border border-stone-300 bg-white px-3">
            <KeyRound className="h-4 w-4 text-stone-400" aria-hidden />
            <input
              className="h-11 w-full outline-none"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={6}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
            />
          </span>
        </label>

        <Button className="w-full" disabled={isPending} type="submit">
          <LogIn className="h-4 w-4" aria-hidden />
          {mode === "login" ? "Sign in" : "Create account"}
        </Button>
      </form>

      <div className="my-5 h-px bg-stone-200" />

      <Button
        className="w-full"
        type="button"
        variant="secondary"
        onClick={handleGoogle}
        disabled={isPending}
      >
        Continue with Google
      </Button>

      {message && (
        <p className="mt-4 rounded-md bg-stone-100 px-3 py-2 text-sm text-stone-700">
          {message}
        </p>
      )}
    </div>
  );
}
