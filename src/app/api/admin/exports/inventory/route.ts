import { NextResponse } from "next/server";
import { logAdminAction } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  await requireAdmin("en");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("sku,barcode,stock_quantity,low_stock_threshold,expiration_date");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminAction({
    action: "export.inventory_csv",
    entityType: "inventory",
    metadata: { rows: data?.length ?? 0 },
  });

  const csv = [
    ["sku", "barcode", "stock_quantity", "low_stock_threshold", "expiration_date"],
    ...(data ?? []).map((product) => [
      product.sku,
      product.barcode,
      String(product.stock_quantity),
      String(product.low_stock_threshold),
      product.expiration_date ?? "",
    ]),
  ]
    .map((row) => row.map(csvCell).join(","))
    .join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="medikofarm-k-inventory.csv"',
    },
  });
}

function csvCell(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}
