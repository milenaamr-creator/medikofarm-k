import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { SiteHeader } from "@/components/layout/site-header";
import { hasSupabaseEnv } from "@/lib/supabase/env";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string }>;
};

export default async function LoginPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const { next } = await searchParams;

  return (
    <div className="min-h-screen bg-[#f7f5ef]">
      <SiteHeader locale={locale} />
      <main className="mx-auto grid max-w-5xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1fr_420px] lg:px-8">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-800">
            Customer access
          </p>
          <h1 className="mt-2 text-3xl font-black">Sign in to MEDIKOFARM-K</h1>
          <p className="mt-3 max-w-2xl text-stone-600">
            Email/password and Google OAuth sessions are handled by Supabase and
            refreshed by middleware.
          </p>
          <p className="mt-5 text-sm text-stone-600">
            New customer?{" "}
            <Link className="font-bold text-emerald-900" href={`/${locale}/signup`}>
              Create an account
            </Link>
          </p>
        </div>
        <AuthForm
          locale={locale}
          mode="login"
          nextPath={next}
          isConfigured={hasSupabaseEnv()}
        />
      </main>
    </div>
  );
}
