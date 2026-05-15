import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { requireUser } from "@/lib/auth";
import { isLocale } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { getUserOrders } from "@/lib/orders";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function OrdersPage({ params }: PageProps) {
  const { locale } = await params;
  const activeLocale = isLocale(locale) ? locale : "en";
  const { user } = await requireUser(activeLocale, `/${activeLocale}/account/orders`);
  const orders = await getUserOrders(user.id);

  return (
    <div className="min-h-screen bg-[#f7f5ef]">
      <SiteHeader locale={activeLocale} />
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-black">Order history</h1>
        <div className="mt-8 space-y-3">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/${activeLocale}/account/orders/${order.id}`}
              className="grid gap-3 rounded-lg border border-stone-200 bg-white p-5 sm:grid-cols-4"
            >
              <span className="font-black">{order.order_number}</span>
              <span className="text-sm text-stone-600">{order.status}</span>
              <span className="text-sm text-stone-600">{new Date(order.created_at).toLocaleDateString()}</span>
              <span className="font-bold sm:text-right">{formatMoney(order.total_cents)}</span>
            </Link>
          ))}
        </div>
        {orders.length === 0 && (
          <div className="mt-8 rounded-lg border border-stone-200 bg-white p-6 text-stone-600">
            No orders yet.
          </div>
        )}
      </main>
    </div>
  );
}
