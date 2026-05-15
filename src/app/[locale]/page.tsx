import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  FileText,
  Languages,
  LockKeyhole,
  PackageCheck,
  Search,
  Sparkles,
  Store,
  Truck,
  UsersRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { SiteHeader } from "@/components/layout/site-header";
import { ProductCard } from "@/components/catalog/product-card";
import { getProducts } from "@/lib/catalog";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/i18n";

type PageProps = {
  params: Promise<{ locale: string }>;
};

const platformCapabilities = [
  { icon: Store, label: "Retail storefront", body: "Catalog, search, filters, wishlist, account area, and checkout path." },
  { icon: UsersRound, label: "Wholesale approval", body: "Pharmacy applications, admin review, B2B pricing, and quote requests." },
  { icon: BarChart3, label: "Admin dashboard", body: "Products, orders, customers, inventory, invoices, exports, and content." },
  { icon: PackageCheck, label: "Amazon readiness", body: "Structured SKUs, barcode fields, inventory logs, and CSV export mapping." },
  { icon: Languages, label: "Multilingual SEO", body: "English and Bulgarian content tables for products and articles." },
  { icon: LockKeyhole, label: "EU compliance", body: "Supabase Auth, RLS, GDPR deletion hooks, policies, and consent structure." },
];

export default async function LocaleHome({ params }: PageProps) {
  const { locale } = await params;
  const activeLocale = isLocale(locale) ? locale : "en";
  const dictionary = getDictionary(activeLocale);
  const home = dictionary.home as Record<string, string>;
  const products = await getProducts(activeLocale, 6);

  return (
    <div className="min-h-screen bg-[#f7f5ef] text-stone-950">
      <SiteHeader locale={locale} />
      <main>
        <section className="border-b border-stone-200 bg-white">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-20">
            <div className="flex flex-col justify-center">
              <p className="mb-5 text-xs font-bold uppercase tracking-[0.24em] text-emerald-800">
                {home.eyebrow}
              </p>
              <h1 className="max-w-4xl text-4xl font-black leading-tight tracking-normal text-stone-950 sm:text-6xl">
                {home.title}
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-stone-600">
                {home.description}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={`/${activeLocale}/products`} className={buttonVariants()}>
                  {home.primaryCta}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <Link
                  href={`/${activeLocale}/architecture`}
                  className={buttonVariants({ variant: "secondary" })}
                >
                  {home.secondaryCta}
                </Link>
              </div>
            </div>

            <div className="grid gap-3 rounded-lg border border-stone-200 bg-[#f7f5ef] p-3">
              <div className="rounded-md bg-emerald-950 p-6 text-white">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">Phase 1</span>
                  <Sparkles className="h-5 w-5" aria-hidden />
                </div>
                <h2 className="mt-8 text-2xl font-black">Database + Auth Foundation</h2>
                <p className="mt-3 text-sm leading-6 text-emerald-50">
                  Production-shaped schema, RLS policies, Supabase clients, locale routing,
                  and first business screens are ready for connection to a Supabase project.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Metric label={home.b2c} value="B2C" />
                <Metric label={home.b2b} value="B2B" />
                <Metric label={home.admin} value="RBAC" />
                <Metric label={home.amazon} value="SKU" />
              </div>
            </div>
          </div>
        </section>

        <section id="catalog" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-800">
                Catalog model
              </p>
              <h2 className="mt-2 text-3xl font-black">Amazon-ready product cards</h2>
            </div>
            <div className="flex items-center gap-2 rounded-md border border-stone-200 bg-white px-3 py-2 text-sm text-stone-500">
              <Search className="h-4 w-4" aria-hidden />
              Search, category, type, and bundle filters plug in here.
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} locale={activeLocale} />
            ))}
          </div>
          {products.length === 0 && (
            <div className="mt-8 rounded-lg border border-stone-200 bg-white p-6 text-stone-600">
              Connect Supabase and add active products with {activeLocale} translations to populate the catalog.
            </div>
          )}
        </section>

        <section id="phase-one" className="border-y border-stone-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {platformCapabilities.map((item) => (
                <div key={item.label} className="rounded-lg border border-stone-200 p-5">
                  <item.icon className="h-6 w-6 text-emerald-800" aria-hidden />
                  <h3 className="mt-5 text-lg font-black">{item.label}</h3>
                  <p className="mt-2 text-sm leading-6 text-stone-600">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-4 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
          <ActionCard icon={Truck} title="Shipping logic" body="ACS and Box Now adapters are isolated behind provider-friendly order shipping records." />
          <ActionCard icon={FileText} title="Invoices" body="Invoice rows store PDF paths, VAT totals, and immutable invoice numbers after payment." />
          <ActionCard icon={Sparkles} title="AI drafts" body="Product and blog draft generation can be added as admin-only workflows later." />
        </section>
      </main>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-stone-200 bg-white p-4">
      <p className="text-2xl font-black">{value}</p>
      <p className="mt-1 text-sm text-stone-500">{label}</p>
    </div>
  );
}

function ActionCard({
  icon: Icon,
  title,
  body,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-lg border border-stone-200 bg-white p-5">
      <Icon className="h-6 w-6 text-emerald-800" aria-hidden />
      <h3 className="mt-4 text-lg font-black">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-stone-600">{body}</p>
    </div>
  );
}
