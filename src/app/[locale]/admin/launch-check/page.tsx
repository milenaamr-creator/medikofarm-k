import { SiteHeader } from "@/components/layout/site-header";
import { requireAdmin } from "@/lib/auth";
import { isLocale } from "@/lib/i18n";
import { getLaunchChecks } from "@/lib/launch-checks";
import { cn } from "@/lib/utils";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function LaunchCheckPage({ params }: PageProps) {
  const { locale } = await params;
  const activeLocale = isLocale(locale) ? locale : "en";
  await requireAdmin(activeLocale);
  const checks = await getLaunchChecks();

  return (
    <div className="min-h-screen bg-[#f7f5ef]">
      <SiteHeader locale={activeLocale} />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-black">Launch readiness</h1>
        <p className="mt-3 text-stone-600">
          Operational checks for payments, email, catalog, sitemap, admin setup, and domain readiness.
        </p>
        <div className="mt-8 space-y-3">
          {checks.map((check) => (
            <div key={check.label} className="rounded-lg border border-stone-200 bg-white p-5">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-black">{check.label}</h2>
                <span
                  className={cn(
                    "rounded px-2 py-1 text-xs font-black uppercase",
                    check.status === "pass" && "bg-emerald-50 text-emerald-900",
                    check.status === "warn" && "bg-amber-50 text-amber-900",
                    check.status === "fail" && "bg-red-50 text-red-900",
                  )}
                >
                  {check.status}
                </span>
              </div>
              <p className="mt-2 text-sm text-stone-600">{check.detail}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
