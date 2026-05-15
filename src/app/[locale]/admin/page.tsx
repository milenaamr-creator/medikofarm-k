import { SiteHeader } from "@/components/layout/site-header";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { isLocale } from "@/lib/i18n";

type PageProps = {
  params: Promise<{ locale: string }>;
};

const adminModules = [
  "Products and images",
  "Inventory and low-stock alerts",
  "Orders and status tracking",
  "Wholesale approvals",
  "Invoices and exports",
  "Blog and SEO content",
  "Coupons and loyalty rules",
  "Amazon export mapping",
];

export default async function AdminPage({ params }: PageProps) {
  const { locale } = await params;
  const activeLocale = isLocale(locale) ? locale : "en";
  await requireAdmin(activeLocale);

  return (
    <div className="min-h-screen bg-[#f7f5ef]">
      <SiteHeader locale={activeLocale} />
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-800">
          Protected route target
        </p>
        <h1 className="mt-2 text-3xl font-black">Admin dashboard foundation</h1>
        <p className="mt-3 max-w-3xl text-stone-600">
          This route is protected by the profiles.role value and only renders for
          admin users. Operational data remains protected by Supabase RLS.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {adminModules.map((module) => (
            <div key={module} className="rounded-lg border border-stone-200 bg-white p-5">
              <h2 className="text-sm font-black">{module}</h2>
            </div>
          ))}
        </div>
        <div className="mt-8 rounded-lg border border-stone-200 bg-white p-5">
          <h2 className="font-black">Amazon-ready exports</h2>
          <div className="mt-4 flex flex-wrap gap-3 text-sm font-bold text-emerald-900">
            <Link href={`/${activeLocale}/admin/products`}>Create product</Link>
            <Link href={`/${activeLocale}/admin/orders`}>Manage orders</Link>
            <Link href={`/${activeLocale}/admin/reviews`}>Moderate reviews</Link>
            <Link href={`/${activeLocale}/admin/launch-check`}>Launch check</Link>
            <Link href="/api/admin/exports/products">Download product CSV</Link>
            <Link href="/api/admin/exports/inventory">Download inventory CSV</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
