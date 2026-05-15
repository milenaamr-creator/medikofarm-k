import { SiteHeader } from "@/components/layout/site-header";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function ArticlesPage({ params }: PageProps) {
  const { locale } = await params;

  return (
    <div className="min-h-screen bg-[#f7f5ef]">
      <SiteHeader locale={locale} />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-black">SEO article system</h1>
        <p className="mt-3 max-w-3xl text-stone-600">
          Blog posts use language-specific rows for clean URLs, meta titles,
          descriptions, excerpts, and long-form supplement guidance content.
        </p>
      </main>
    </div>
  );
}
