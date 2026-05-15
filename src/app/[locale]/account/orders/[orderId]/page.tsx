import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { requireUser } from "@/lib/auth";
import { isLocale } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { getUserOrder } from "@/lib/orders";

type PageProps = {
  params: Promise<{ locale: string; orderId: string }>;
};

export default async function OrderDetailPage({ params }: PageProps) {
  const { locale, orderId } = await params;
  const activeLocale = isLocale(locale) ? locale : "en";
  const { user } = await requireUser(activeLocale, `/${activeLocale}/account/orders/${orderId}`);
  const order = await getUserOrder(user.id, orderId);

  if (!order) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#f7f5ef]">
      <SiteHeader locale={activeLocale} />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <Link href={`/${activeLocale}/account/orders`} className="text-sm font-bold text-emerald-900">
          Back to orders
        </Link>
        <h1 className="mt-4 text-3xl font-black">{order.order_number}</h1>
        <p className="mt-2 text-stone-600">Status: {order.status}</p>
        {order.tracking_url && (
          <a className="mt-3 inline-block font-bold text-emerald-900" href={order.tracking_url}>
            Track shipment
          </a>
        )}

        <section className="mt-8 rounded-lg border border-stone-200 bg-white p-6">
          <h2 className="text-xl font-black">Items</h2>
          <div className="mt-4 space-y-3">
            {order.order_items.map((item: { id: string; name: string; sku: string; quantity: number; total_cents: number }) => (
              <div key={item.id} className="flex justify-between gap-4 border-t border-stone-100 pt-3">
                <div>
                  <p className="font-bold">{item.name}</p>
                  <p className="font-mono text-xs text-stone-500">{item.sku} x {item.quantity}</p>
                </div>
                <p className="font-bold">{formatMoney(item.total_cents)}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-4 rounded-lg border border-stone-200 bg-white p-6">
          <h2 className="text-xl font-black">Totals</h2>
          <TotalRow label="Subtotal" value={formatMoney(order.subtotal_cents)} />
          <TotalRow label="VAT included" value={formatMoney(order.vat_cents)} />
          <TotalRow label="Shipping" value={formatMoney(order.shipping_cents)} />
          <TotalRow label="Total" value={formatMoney(order.total_cents)} strong />
        </section>

        {order.invoices?.[0] && (
          <Link
            href={`/api/invoices/${order.invoices[0].id}`}
            className="mt-4 inline-flex font-bold text-emerald-900"
          >
            Download invoice PDF
          </Link>
        )}
      </main>
    </div>
  );
}

function TotalRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="mt-3 flex justify-between">
      <span className="text-stone-600">{label}</span>
      <span className={strong ? "text-xl font-black" : "font-bold"}>{value}</span>
    </div>
  );
}
