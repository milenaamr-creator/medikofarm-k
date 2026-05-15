import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { LogoutButton } from "@/components/auth/logout-button";
import { requireUser } from "@/lib/auth";
import { isLocale } from "@/lib/i18n";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function AccountPage({ params }: PageProps) {
  const { locale } = await params;
  const activeLocale = isLocale(locale) ? locale : "en";
  const { user, profile } = await requireUser(activeLocale, `/${activeLocale}/account`);

  return (
    <div className="min-h-screen bg-[#f7f5ef]">
      <SiteHeader locale={activeLocale} />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <h1 className="text-3xl font-black">Customer dashboard</h1>
            <p className="mt-3 max-w-2xl text-stone-600">
              Signed in as {user.email}. Role:{" "}
              <span className="font-bold">{profile?.role ?? "customer"}</span>.
            </p>
            <p className="mt-2 text-sm text-stone-500">
              Loyalty points: {profile?.loyalty_points ?? 0}
            </p>
          </div>
          <LogoutButton locale={activeLocale} />
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {[
            { label: "Order history", href: `/${activeLocale}/account/orders` },
            { label: "Wishlist" },
            { label: "Saved addresses" },
            { label: "Invoice downloads", href: `/${activeLocale}/account/orders` },
          ].map((item) => (
            <div key={item.label} className="rounded-lg border border-stone-200 bg-white p-5">
              <h2 className="font-black">{item.label}</h2>
              <p className="mt-2 text-sm text-stone-600">
                Backed by the Supabase schema and protected by account-level RLS.
              </p>
              {item.href && (
                <Link className="mt-4 inline-block text-sm font-bold text-emerald-900" href={item.href}>
                  Open
                </Link>
              )}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
