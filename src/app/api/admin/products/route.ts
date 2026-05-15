import { NextResponse } from "next/server";
import { logAdminAction } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

type ProductPayload = {
  categorySlug: string;
  type: "liquid" | "powder" | "capsule" | "bundle";
  sku: string;
  barcode: string;
  retailPriceCents: number;
  stockQuantity: number;
  enName: string;
  enSlug: string;
  enDescription: string;
  bgName: string;
  bgSlug: string;
  bgDescription: string;
  dosageInfo: string;
  usageInfo: string;
  ingredients: string;
  keyBenefits: string[];
  imageStoragePath?: string;
  enMetaTitle: string;
  enMetaDescription: string;
  bgMetaTitle: string;
  bgMetaDescription: string;
};

export async function POST(request: Request) {
  await requireAdmin("en");
  const body = (await request.json()) as ProductPayload;
  const supabase = await createClient();

  if (!isValidSku(body.sku) || !isValidBarcode(body.barcode)) {
    return NextResponse.json({ error: "Invalid SKU or barcode format." }, { status: 400 });
  }

  const { data: category } = await supabase
    .from("categories")
    .select("id")
    .eq("slug", body.categorySlug)
    .single();

  if (!category) {
    return NextResponse.json({ error: "Category not found." }, { status: 400 });
  }

  const { data: product, error } = await supabase
    .from("products")
    .insert({
      category_id: category.id,
      type: body.type,
      sku: body.sku,
      barcode: body.barcode,
      retail_price_cents: body.retailPriceCents,
      dosage_info: body.dosageInfo,
      usage_info: body.usageInfo,
      ingredients: body.ingredients,
      key_benefits: body.keyBenefits,
      stock_quantity: body.stockQuantity,
      is_active: true,
    })
    .select("id")
    .single();

  if (error || !product) {
    return NextResponse.json({ error: error?.message ?? "Product creation failed." }, { status: 500 });
  }

  const { error: translationError } = await supabase.from("product_translations").insert([
    {
      product_id: product.id,
      locale: "en",
      name: body.enName,
      slug: body.enSlug,
      short_description: body.enDescription,
      description: body.enDescription,
      meta_title: body.enMetaTitle || body.enName,
      meta_description: body.enMetaDescription || body.enDescription,
    },
    {
      product_id: product.id,
      locale: "bg",
      name: body.bgName,
      slug: body.bgSlug,
      short_description: body.bgDescription,
      description: body.bgDescription,
      meta_title: body.bgMetaTitle || body.bgName,
      meta_description: body.bgMetaDescription || body.bgDescription,
    },
  ]);

  if (translationError) {
    return NextResponse.json({ error: translationError.message }, { status: 500 });
  }

  if (body.imageStoragePath) {
    await supabase.from("product_images").insert({
      product_id: product.id,
      storage_path: body.imageStoragePath,
      alt_text: body.enName,
      is_primary: true,
    });
  }

  await logAdminAction({
    action: "product.create",
    entityType: "product",
    entityId: product.id,
    metadata: { sku: body.sku },
  });

  return NextResponse.json({ productId: product.id });
}

function isValidSku(value: string) {
  return /^MK-[A-Z0-9]+-[A-Z0-9]+-[A-Z0-9]+-EU$/.test(value);
}

function isValidBarcode(value: string) {
  return /^\d{8,14}$/.test(value);
}
