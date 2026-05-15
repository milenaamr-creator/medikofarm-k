import type { MetadataRoute } from "next";
import { locales } from "@/lib/constants";
import { getProducts } from "@/lib/catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const staticRoutes = locales.flatMap((locale) =>
    ["", "/products", "/articles"].map((path) => ({
      url: `${siteUrl}/${locale}${path}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.8,
    })),
  );

  const productRoutes = (
    await Promise.all(
      locales.map(async (locale) => {
        const products = await getProducts(locale);
        return products.map((product) => ({
          url: `${siteUrl}/${locale}/product/${product.slug}`,
          lastModified: new Date(),
          changeFrequency: "weekly" as const,
          priority: 0.9,
        }));
      }),
    )
  ).flat();

  return [...staticRoutes, ...productRoutes];
}
