import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{ invoiceId: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { user } = await requireUser("en");
  const { invoiceId } = await context.params;
  const supabase = await createClient();
  const { data: invoice, error } = await supabase
    .from("invoices")
    .select("invoice_number,pdf_storage_path,orders(profile_id)")
    .eq("id", invoiceId)
    .single();

  if (error || !invoice?.pdf_storage_path) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }

  const order = Array.isArray(invoice.orders) ? invoice.orders[0] : invoice.orders;

  if (order?.profile_id !== user.id) {
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  }

  const { data: file, error: downloadError } = await supabase.storage
    .from("invoices")
    .download(invoice.pdf_storage_path);

  if (downloadError || !file) {
    return NextResponse.json({ error: "Invoice file not found" }, { status: 404 });
  }

  return new NextResponse(file, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${invoice.invoice_number}.pdf"`,
    },
  });
}
