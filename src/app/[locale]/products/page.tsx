import { ProductCard } from "@/components/catalog/product-card";
import { SiteHeader } from "@/components/layout/site-header";
import { getProducts } from "@/lib/catalog";
import { isLocale } from "@/lib/i18n";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function ProductsPage({ params }: PageProps) {
  const { locale } = await params;
  const activeLocale = isLocale(locale) ? locale : "en";
  const products = await getProducts(activeLocale);

  return (
    <div className="min-h-screen bg-[#f7f5ef]">
      <SiteHeader locale={activeLocale} />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-800">
              Product catalog
            </p>
            <h1 className="mt-2 text-3xl font-black">Supplements</h1>
          </div>
          <p className="text-sm text-stone-600">{products.length} active products</p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} locale={activeLocale} />
          ))}
        </div>

        {products.length === 0 && (
          <div className="mt-8 rounded-lg border border-stone-200 bg-white p-6 text-stone-600">
            No products are visible yet. Add active products and translations in Supabase.
          </div>
        )}
      </main>
    </div>
  );
}
