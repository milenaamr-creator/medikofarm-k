import { CheckoutForm } from "@/components/checkout/checkout-form";
import { SiteHeader } from "@/components/layout/site-header";
import { requireUser } from "@/lib/auth";
import { isLocale } from "@/lib/i18n";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function CheckoutPage({ params }: PageProps) {
  const { locale } = await params;
  const activeLocale = isLocale(locale) ? locale : "en";
  await requireUser(activeLocale, `/${activeLocale}/checkout`);

  return (
    <div className="min-h-screen bg-[#f7f5ef]">
      <SiteHeader locale={activeLocale} />
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-black">Checkout</h1>
        <p className="mt-3 text-stone-600">
          Create an order with VAT, shipping, payment method, and invoice records.
        </p>
        <div className="mt-8">
          <CheckoutForm locale={activeLocale} />
        </div>
      </main>
    </div>
  );
}
