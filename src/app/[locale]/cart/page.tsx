import { CartClient } from "@/components/cart/cart-client";
import { SiteHeader } from "@/components/layout/site-header";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function CartPage({ params }: PageProps) {
  const { locale } = await params;

  return (
    <div className="min-h-screen bg-[#f7f5ef]">
      <SiteHeader locale={locale} />
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-black">Cart</h1>
        <div className="mt-8">
          <CartClient locale={locale} />
        </div>
      </main>
    </div>
  );
}
