import { SiteHeader } from "@/components/layout/site-header";

type PageProps = {
  params: Promise<{ locale: string }>;
};

const phases = [
  "Database, authentication, RLS, roles, and locale-aware app shell",
  "Catalog, product detail pages, cart, checkout order creation, and account dashboard",
  "Admin dashboard for products, customers, orders, inventory, invoices, exports, and content",
  "Stripe, PayPal, bank transfer, cash on delivery, ACS, and Box Now integrations",
  "SEO article system, sitemaps, product structured data, and multilingual growth",
  "Admin AI drafting tools and customer support chatbot",
];

export default async function ArchitecturePage({ params }: PageProps) {
  const { locale } = await params;

  return (
    <div className="min-h-screen bg-[#f7f5ef]">
      <SiteHeader locale={locale} />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-800">
          Build roadmap
        </p>
        <h1 className="mt-2 text-3xl font-black">Production architecture</h1>
        <p className="mt-3 max-w-3xl text-stone-600">
          The platform is split into testable phases so MEDIKOFARM-K can launch a
          working MVP first, then grow into wholesale, marketplace, SEO, and mobile
          surfaces without rewiring core data.
        </p>
        <div className="mt-8 space-y-3">
          {phases.map((phase, index) => (
            <div key={phase} className="rounded-lg border border-stone-200 bg-white p-5">
              <p className="text-sm font-black text-emerald-800">Phase {index + 1}</p>
              <p className="mt-1 text-stone-700">{phase}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
