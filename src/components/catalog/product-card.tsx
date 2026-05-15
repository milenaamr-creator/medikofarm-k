import Link from "next/link";
import Image from "next/image";
import { Boxes } from "lucide-react";
import { AddToCartButton } from "@/components/catalog/add-to-cart-button";
import { type ProductCard as ProductCardType } from "@/lib/catalog";
import { formatMoney } from "@/lib/money";

export function ProductCard({
  product,
  locale,
}: {
  product: ProductCardType;
  locale: string;
}) {
  return (
    <article className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <Link
        href={`/${locale}/product/${product.slug}`}
        className="flex aspect-[4/3] items-center justify-center rounded-md bg-[#e9efe5] text-emerald-950"
      >
        {product.imagePath?.startsWith("/") ? (
          <Image
            src={product.imagePath}
            alt={product.name}
            width={480}
            height={360}
            className="h-full w-full rounded-md object-cover"
          />
        ) : (
          <Boxes className="h-12 w-12" aria-hidden />
        )}
      </Link>
      <div className="mt-5 flex items-center justify-between gap-3">
        <span className="rounded bg-emerald-50 px-2 py-1 text-xs font-bold uppercase text-emerald-900">
          {product.badge}
        </span>
        <span className="text-sm font-bold">{formatMoney(product.priceCents)}</span>
      </div>
      <Link href={`/${locale}/product/${product.slug}`}>
        <h3 className="mt-4 text-xl font-black">{product.name}</h3>
      </Link>
      <p className="mt-2 text-sm text-stone-500">{product.category}</p>
      {product.shortDescription && (
        <p className="mt-3 line-clamp-2 text-sm leading-6 text-stone-600">
          {product.shortDescription}
        </p>
      )}
      <p className="mt-4 rounded-md bg-stone-100 px-3 py-2 font-mono text-xs text-stone-600">
        {product.sku}
      </p>
      <div className="mt-4">
        <AddToCartButton product={product} />
      </div>
    </article>
  );
}
