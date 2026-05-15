import { ReviewModeration } from "@/components/admin/review-moderation";
import { SiteHeader } from "@/components/layout/site-header";
import { requireAdmin } from "@/lib/auth";
import { isLocale } from "@/lib/i18n";
import { getPendingReviews } from "@/lib/reviews";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function AdminReviewsPage({ params }: PageProps) {
  const { locale } = await params;
  const activeLocale = isLocale(locale) ? locale : "en";
  await requireAdmin(activeLocale);
  const reviews = await getPendingReviews();

  return (
    <div className="min-h-screen bg-[#f7f5ef]">
      <SiteHeader locale={activeLocale} />
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-black">Review moderation</h1>
        <div className="mt-8 space-y-3">
          {reviews.map((review) => (
            <article key={review.id} className="rounded-lg border border-stone-200 bg-white p-5">
              <p className="text-sm font-bold">{review.rating} stars</p>
              {review.title && <h2 className="mt-2 font-black">{review.title}</h2>}
              {review.body && <p className="mt-2 text-sm text-stone-600">{review.body}</p>}
              <ReviewModeration reviewId={review.id} />
            </article>
          ))}
          {reviews.length === 0 && (
            <div className="rounded-lg border border-stone-200 bg-white p-6 text-stone-600">
              No pending reviews.
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
