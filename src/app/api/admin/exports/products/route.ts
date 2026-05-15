import { NextResponse } from "next/server";
import { logAdminAction } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  await requireAdmin("en");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("sku,barcode,type,retail_price_cents,vat_rate,stock_quantity,product_translations(name,locale,slug)");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminAction({
    action: "export.products_csv",
    entityType: "product",
    metadata: { rows: data?.length ?? 0 },
  });

  const csv = [
    ["sku", "barcode", "type", "price_eur", "vat_rate", "stock_quantity", "en_name", "bg_name", "en_slug", "bg_slug"],
    ...(data ?? []).map((product) => {
      const en = product.product_translations?.find((translation) => translation.locale === "en");
      const bg = product.product_translations?.find((translation) => translation.locale === "bg");
      return [
        product.sku,
        product.barcode,
        product.type,
        (product.retail_price_cents / 100).toFixed(2),
        String(product.vat_rate),
        String(product.stock_quantity),
        en?.name ?? "",
        bg?.name ?? "",
        en?.slug ?? "",
        bg?.slug ?? "",
      ];
    }),
  ]
    .map((row) => row.map(csvCell).join(","))
    .join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="medikofarm-k-products.csv"',
    },
  });
}

function csvCell(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}
