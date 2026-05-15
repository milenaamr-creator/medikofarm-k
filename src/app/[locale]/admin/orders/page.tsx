import { AdminOrderManager } from "@/components/admin/admin-order-manager";
import { SiteHeader } from "@/components/layout/site-header";
import { requireAdmin } from "@/lib/auth";
import { isLocale } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { getAllOrders } from "@/lib/orders";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function AdminOrdersPage({ params }: PageProps) {
  const { locale } = await params;
  const activeLocale = isLocale(locale) ? locale : "en";
  await requireAdmin(activeLocale);
  const orders = await getAllOrders();

  return (
    <div className="min-h-screen bg-[#f7f5ef]">
      <SiteHeader locale={activeLocale} />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-black">Admin orders</h1>
        <div className="mt-8 space-y-3">
          {orders.map((order) => (
            <div key={order.id} className="rounded-lg border border-stone-200 bg-white p-5">
              <div className="grid gap-2 md:grid-cols-5">
                <p className="font-black">{order.order_number}</p>
                <p className="text-sm text-stone-600">{order.customer_email}</p>
                <p className="text-sm text-stone-600">{order.status}</p>
                <p className="font-bold">{formatMoney(order.total_cents)}</p>
                <p className="text-sm text-stone-500">{new Date(order.created_at).toLocaleDateString()}</p>
              </div>
              <div className="mt-4">
                <AdminOrderManager
                  orderId={order.id}
                  initialStatus={order.status}
                  initialTrackingNumber={order.tracking_number}
                />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
