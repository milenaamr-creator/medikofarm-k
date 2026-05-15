import { AdminProductForm } from "@/components/admin/admin-product-form";
import { SiteHeader } from "@/components/layout/site-header";
import { requireAdmin } from "@/lib/auth";
import { isLocale } from "@/lib/i18n";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function AdminProductsPage({ params }: PageProps) {
  const { locale } = await params;
  const activeLocale = isLocale(locale) ? locale : "en";
  await requireAdmin(activeLocale);

  return (
    <div className="min-h-screen bg-[#f7f5ef]">
      <SiteHeader locale={activeLocale} />
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-black">Create product</h1>
        <p className="mt-3 text-stone-600">
          Create an active bilingual product and verify it on the storefront catalog.
        </p>
        <div className="mt-8">
          <AdminProductForm />
        </div>
      </main>
    </div>
  );
}
