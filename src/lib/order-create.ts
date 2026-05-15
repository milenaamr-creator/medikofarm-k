import type { SupabaseClient } from "@supabase/supabase-js";
import { createInvoicePdf } from "@/lib/invoices";
import { formatMoney } from "@/lib/money";
import { quoteShipping } from "@/lib/shipping";
import { sendOrderEmails, sendTransactionalEmail } from "@/lib/email";

type SupabaseLike = SupabaseClient;

export type PreparedLine = {
  productId: string;
  sku: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
  vatRate: number;
  totalCents: number;
  vatCents: number;
};

export type PreparedOrder = {
  profileId: string;
  customerEmail: string;
  paymentMethod: "stripe" | "paypal" | "cash_on_delivery" | "bank_transfer";
  address: Record<string, unknown> & { countryCode: string };
  lines: PreparedLine[];
};

export async function createConfirmedOrder(
  supabase: SupabaseLike,
  prepared: PreparedOrder,
  options: {
    paymentStatus: "paid" | "manual_review" | "pending";
    orderStatus: "paid" | "pending_payment";
    providerReference?: string;
  },
) {
  const subtotalCents = prepared.lines.reduce((total, line) => total + line.totalCents, 0);
  const vatCents = prepared.lines.reduce((total, line) => total + line.vatCents, 0);
  const shippingQuote = quoteShipping(subtotalCents, prepared.address.countryCode);
  const discountCents = 0;
  const totalCents = subtotalCents + shippingQuote.costCents - discountCents;
  const orderNumber = `MK-${Date.now()}`;
  const invoiceNumber = `INV-${orderNumber}`;

  const insertOrder = supabase.from("orders").insert({
    profile_id: prepared.profileId,
    order_number: orderNumber,
    status: options.orderStatus,
    currency: "EUR",
    subtotal_cents: subtotalCents,
    vat_cents: vatCents,
    shipping_cents: shippingQuote.costCents,
    discount_cents: discountCents,
    total_cents: totalCents,
    customer_email: prepared.customerEmail,
    shipping_address: prepared.address,
    billing_address: prepared.address,
  });

  const { data: order, error: orderError } = await insertOrder
    .select("id,order_number")
    .single();

  if (orderError || !order || typeof order !== "object" || !("id" in order)) {
    throw new Error(orderError?.message ?? "Order creation failed.");
  }

  const orderId = String(order.id);
  const orderNumberValue = String(order.order_number);

  await supabase.from("order_items").insert(
    prepared.lines.map((line) => ({
      order_id: orderId,
      product_id: line.productId,
      sku: line.sku,
      name: line.name,
      quantity: line.quantity,
      unit_price_cents: line.unitPriceCents,
      vat_rate: line.vatRate,
      total_cents: line.totalCents,
    })),
  );

  await supabase.from("payments").insert({
    order_id: orderId,
    provider: prepared.paymentMethod,
    status: options.paymentStatus,
    amount_cents: totalCents,
    provider_reference: options.providerReference ?? null,
    manual_instructions: manualInstructions(prepared.paymentMethod),
  });

  await supabase.from("shipping").insert({
    order_id: orderId,
    provider: shippingQuote.provider,
    country_code: shippingQuote.countryCode,
    cost_cents: shippingQuote.costCents,
    tracking_url: shippingQuote.trackingUrl,
    provider_payload: { integration_status: "ready_for_provider_credentials" },
  });

  const pdfBytes = createInvoicePdf({
    invoiceNumber,
    orderNumber: orderNumberValue,
    customerEmail: prepared.customerEmail,
    issuedAt: new Date().toISOString().slice(0, 10),
    subtotalCents,
    vatCents,
    shippingCents: shippingQuote.costCents,
    discountCents,
    totalCents,
    lines: prepared.lines,
  });
  const invoicePath = `${prepared.profileId}/${orderId}.pdf`;

  await supabase.storage.from("invoices").upload(invoicePath, pdfBytes, {
    contentType: "application/pdf",
    upsert: true,
  });

  await supabase.from("invoices").insert({
    order_id: orderId,
    invoice_number: invoiceNumber,
    pdf_storage_path: invoicePath,
    company_details: {
      name: "MEDIKOFARM-K",
      currency: "EUR",
    },
    vat_breakdown: {
      vat_cents: vatCents,
      subtotal_cents: subtotalCents,
    },
  });

  await sendOrderEmails({
    customerEmail: prepared.customerEmail,
    orderNumber: orderNumberValue,
    total: formatMoney(totalCents),
  });

  await sendTransactionalEmail({
    to: prepared.customerEmail,
    subject: `Invoice ${invoiceNumber}`,
    html: `<p>Your invoice <strong>${invoiceNumber}</strong> is available in your MEDIKOFARM-K account.</p>`,
  });

  return { orderId, orderNumber: orderNumberValue, totalCents };
}

function manualInstructions(method: PreparedOrder["paymentMethod"]) {
  if (method === "bank_transfer") {
    return "Bank transfer pending. Admin must approve payment before fulfillment.";
  }

  if (method === "cash_on_delivery") {
    return "Cash on delivery selected. Payment is collected by courier.";
  }

  return null;
}
