import { SiteHeader } from "@/components/layout/site-header";
import { requireWholesaleApproved } from "@/lib/auth";
import { isLocale } from "@/lib/i18n";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function WholesalePage({ params }: PageProps) {
  const { locale } = await params;
  const activeLocale = isLocale(locale) ? locale : "en";
  const { profile } = await requireWholesaleApproved(activeLocale);

  return (
    <div className="min-h-screen bg-[#f7f5ef]">
      <SiteHeader locale={activeLocale} />
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-black">Pharmacy wholesale registration</h1>
        <p className="mt-3 text-stone-600">
          Approved wholesale access is active for {profile?.email}. Wholesale
          applications are stored in <strong>wholesale_requests</strong>, reviewed
          by admins, and unlock wholesale prices only after approval.
        </p>
        <div className="mt-8 rounded-lg border border-stone-200 bg-white p-6">
          <h2 className="font-black">Approval workflow</h2>
          <ol className="mt-4 space-y-3 text-sm text-stone-600">
            <li>1. Pharmacy creates an account and submits business details.</li>
            <li>2. Admin verifies documents and approves or rejects access.</li>
            <li>3. Approved profiles can see wholesale pricing and request quotes.</li>
          </ol>
        </div>
      </main>
    </div>
  );
}
