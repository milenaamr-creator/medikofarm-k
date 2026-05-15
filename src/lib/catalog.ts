import { type Locale } from "@/lib/constants";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type ProductCard = {
  id: string;
  name: string;
  slug: string;
  category: string;
  type: "liquid" | "powder" | "capsule" | "bundle";
  priceCents: number;
  sku: string;
  barcode: string;
  badge: string;
  shortDescription: string | null;
  description?: string | null;
  dosageInfo?: string | null;
  usageInfo?: string | null;
  ingredients?: string | null;
  keyBenefits: string[];
  imagePath: string | null;
  stockQuantity: number;
};

type ProductTranslationRow = {
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  products: {
    id: string;
    sku: string;
    barcode: string;
    type: ProductCard["type"];
    retail_price_cents: number;
    dosage_info: string | null;
    usage_info: string | null;
    ingredients: string | null;
    key_benefits: string[];
    stock_quantity: number;
    product_images: Array<{
      storage_path: string;
      alt_text: string | null;
      is_primary: boolean;
      sort_order: number;
    }>;
    categories: {
      category_translations: Array<{ name: string; locale: string }>;
    } | null;
  };
};

export async function getProducts(locale: Locale, limit?: number) {
  if (!hasSupabaseEnv()) {
    return [];
  }

  const supabase = await createClient();
  let query = supabase
    .from("product_translations")
    .select(
      `
        name,
        slug,
        short_description,
        description,
        products!inner (
          id,
          sku,
          barcode,
          type,
          retail_price_cents,
          dosage_info,
          usage_info,
          ingredients,
          key_benefits,
          stock_quantity,
          product_images (
            storage_path,
            alt_text,
            is_primary,
            sort_order
          ),
          is_active,
          categories (
            category_translations (
              name,
              locale
            )
          )
        )
      `,
    )
    .eq("locale", locale)
    .eq("products.is_active", true)
    .order("name", { ascending: true });

  if (limit) {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error || !data) {
    return [];
  }

  return (data as unknown as ProductTranslationRow[]).map(mapProductRow);
}

export async function getProductBySlug(locale: Locale, slug: string) {
  if (!hasSupabaseEnv()) {
    return null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("product_translations")
    .select(
      `
        name,
        slug,
        short_description,
        description,
        products!inner (
          id,
          sku,
          barcode,
          type,
          retail_price_cents,
          dosage_info,
          usage_info,
          ingredients,
          key_benefits,
          stock_quantity,
          product_images (
            storage_path,
            alt_text,
            is_primary,
            sort_order
          ),
          is_active,
          categories (
            category_translations (
              name,
              locale
            )
          )
        )
      `,
    )
    .eq("locale", locale)
    .eq("slug", slug)
    .eq("products.is_active", true)
    .single();

  if (error || !data) {
    return null;
  }

  return mapProductRow(data as unknown as ProductTranslationRow);
}

function mapProductRow(row: ProductTranslationRow): ProductCard {
  const category =
    row.products.categories?.category_translations.find(
      (translation) => translation.locale === "en",
    )?.name ??
    row.products.categories?.category_translations[0]?.name ??
    "Supplements";

  return {
    id: row.products.id,
    name: row.name,
    slug: row.slug,
    category,
    type: row.products.type,
    priceCents: row.products.retail_price_cents,
    sku: row.products.sku,
    barcode: row.products.barcode,
    badge: titleCase(row.products.type),
    shortDescription: row.short_description,
    description: row.description,
    dosageInfo: row.products.dosage_info,
    usageInfo: row.products.usage_info,
    ingredients: row.products.ingredients,
    keyBenefits: row.products.key_benefits ?? [],
    imagePath:
      [...(row.products.product_images ?? [])].sort((a, b) => {
        if (a.is_primary && !b.is_primary) return -1;
        if (!a.is_primary && b.is_primary) return 1;
        return a.sort_order - b.sort_order;
      })[0]?.storage_path ?? null,
    stockQuantity: row.products.stock_quantity,
  };
}

function titleCase(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
