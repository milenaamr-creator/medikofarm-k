import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import { Boxes, CheckCircle2, CreditCard, ShieldCheck, Star, Truck } from "lucide-react";
import { AddToCartButton } from "@/components/catalog/add-to-cart-button";
import { ProductCard } from "@/components/catalog/product-card";
import { ReviewForm } from "@/components/reviews/review-form";
import { SiteHeader } from "@/components/layout/site-header";
import { getProductBySlug, getProducts } from "@/lib/catalog";
import { formatMoney } from "@/lib/money";
import { isLocale } from "@/lib/i18n";
import { getProductReviews, userCanReviewProduct } from "@/lib/reviews";
import { getSessionProfile } from "@/lib/auth";

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const activeLocale = isLocale(locale) ? locale : "en";
  const product = await getProductBySlug(activeLocale, slug);

  if (!product) {
    return {};
  }

  return {
    title: `${product.name} | MEDIKOFARM-K`,
    description: product.shortDescription ?? product.description ?? "MEDIKOFARM-K supplement product.",
    openGraph: {
      title: product.name,
      description: product.shortDescription ?? undefined,
      type: "website",
      locale: activeLocale,
      images: product.imagePath?.startsWith("/") ? [product.imagePath] : undefined,
    },
    alternates: {
      canonical: `/${activeLocale}/product/${product.slug}`,
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { locale, slug } = await params;
  const activeLocale = isLocale(locale) ? locale : "en";
  const product = await getProductBySlug(activeLocale, slug);

  if (!product) {
    notFound();
  }

  const [relatedProducts, reviews, session] = await Promise.all([
    getProducts(activeLocale, 4),
    getProductReviews(product.id),
    getSessionProfile(),
  ]);
  const canReview = session.user ? await userCanReviewProduct(session.user.id, product.id) : false;
  const visibleRelated = relatedProducts.filter((item) => item.id !== product.id).slice(0, 3);
  const benefits = product.keyBenefits.length
    ? product.keyBenefits
    : ["Bilingual product information", "EU-ready catalog data", "Secure checkout"];

  return (
    <div className="min-h-screen bg-[#f7f5ef]">
      <SiteHeader locale={activeLocale} />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="flex aspect-square items-center justify-center rounded-lg border border-stone-200 bg-[#e9efe5] text-emerald-950">
          {product.imagePath?.startsWith("/") ? (
            <Image
              src={product.imagePath}
              alt={product.name}
              width={720}
              height={720}
              priority
              className="h-full w-full rounded-lg object-cover"
            />
          ) : (
            <Boxes className="h-20 w-20" aria-hidden />
          )}
        </div>
        <section className="rounded-lg border border-stone-200 bg-white p-6">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-800">
            {product.category}
          </p>
          <h1 className="mt-3 text-4xl font-black">{product.name}</h1>
          <p className="mt-4 text-2xl font-black">{formatMoney(product.priceCents)}</p>
          {product.shortDescription && (
            <p className="mt-5 text-stone-600">{product.shortDescription}</p>
          )}
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {benefits.slice(0, 3).map((benefit) => (
              <div key={benefit} className="rounded-md bg-emerald-50 p-3 text-sm font-semibold text-emerald-950">
                <CheckCircle2 className="mb-2 h-4 w-4" aria-hidden />
                {benefit}
              </div>
            ))}
          </div>
          <div className="mt-6">
            <AddToCartButton product={product} />
          </div>
          <div className="mt-6 grid gap-3 text-sm sm:grid-cols-3">
            <TrustBadge icon={ShieldCheck} label="EU-ready compliance" />
            <TrustBadge icon={CreditCard} label="Secure payment" />
            <TrustBadge icon={Truck} label="Tracked shipping" />
          </div>
          <div className="mt-8 grid gap-3 text-sm sm:grid-cols-2">
            <Info label="SKU" value={product.sku} />
            <Info label="Barcode" value={product.barcode} />
            <Info label="Type" value={product.badge} />
            <Info label="Stock" value={`${product.stockQuantity} units`} />
          </div>
          {(product.description || product.dosageInfo || product.ingredients) && (
            <div className="mt-8 space-y-5 border-t border-stone-200 pt-6">
              {product.description && <ContentBlock title="Description" body={product.description} />}
              {product.dosageInfo && <ContentBlock title="Dosage" body={product.dosageInfo} />}
              {product.usageInfo && <ContentBlock title="Usage" body={product.usageInfo} />}
              {product.ingredients && <ContentBlock title="Ingredients" body={product.ingredients} />}
            </div>
          )}
        </section>
        </div>

        <section className="mt-10 rounded-lg border border-stone-200 bg-white p-6">
          <h2 className="text-2xl font-black">Customer reviews</h2>
          <div className="mt-5 space-y-4">
            {reviews.map((review) => (
              <article key={review.id} className="border-t border-stone-100 pt-4">
                <div className="flex gap-1 text-emerald-800">
                  {Array.from({ length: review.rating }).map((_, index) => (
                    <Star key={index} className="h-4 w-4 fill-current" aria-hidden />
                  ))}
                </div>
                {review.title && <h3 className="mt-2 font-black">{review.title}</h3>}
                {review.body && <p className="mt-1 text-sm leading-6 text-stone-600">{review.body}</p>}
              </article>
            ))}
            {reviews.length === 0 && <p className="text-sm text-stone-600">No approved reviews yet.</p>}
          </div>
          {canReview && <ReviewForm productId={product.id} />}
        </section>

        {visibleRelated.length > 0 && (
          <section className="mt-10">
            <h2 className="text-2xl font-black">Related products</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {visibleRelated.map((item) => (
                <ProductCard key={item.id} product={item} locale={activeLocale} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function TrustBadge({ icon: Icon, label }: { icon: typeof ShieldCheck; label: string }) {
  return (
    <div className="flex items-center gap-2 rounded-md border border-stone-200 p-3 font-semibold text-stone-700">
      <Icon className="h-4 w-4 text-emerald-800" aria-hidden />
      {label}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-stone-100 p-3">
      <p className="text-xs font-bold uppercase text-stone-500">{label}</p>
      <p className="mt-1 font-semibold text-stone-800">{value}</p>
    </div>
  );
}

function ContentBlock({ title, body }: { title: string; body: string }) {
  return (
    <section>
      <h2 className="font-black">{title}</h2>
      <p className="mt-2 leading-7 text-stone-600">{body}</p>
    </section>
  );
}
