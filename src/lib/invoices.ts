import { formatMoney } from "@/lib/money";

type InvoiceLine = {
  name: string;
  sku: string;
  quantity: number;
  unitPriceCents: number;
  totalCents: number;
};

export type InvoicePayload = {
  invoiceNumber: string;
  orderNumber: string;
  customerEmail: string;
  issuedAt: string;
  subtotalCents: number;
  vatCents: number;
  shippingCents: number;
  discountCents: number;
  totalCents: number;
  lines: InvoiceLine[];
};

export function createInvoicePdf(payload: InvoicePayload) {
  const lines = [
    "MEDIKOFARM-K",
    "EU Supplement Commerce",
    "VAT invoice",
    "",
    `Invoice: ${payload.invoiceNumber}`,
    `Order: ${payload.orderNumber}`,
    `Issued: ${payload.issuedAt}`,
    `Customer: ${payload.customerEmail}`,
    "",
    "Items",
    ...payload.lines.map(
      (line) =>
        `${line.quantity} x ${line.name} (${line.sku}) - ${formatMoney(line.totalCents)}`,
    ),
    "",
    `Subtotal: ${formatMoney(payload.subtotalCents)}`,
    `VAT: ${formatMoney(payload.vatCents)}`,
    `Shipping: ${formatMoney(payload.shippingCents)}`,
    `Discount: ${formatMoney(payload.discountCents)}`,
    `Total: ${formatMoney(payload.totalCents)}`,
  ];

  return buildSimplePdf(lines);
}

function buildSimplePdf(lines: string[]) {
  const content = [
    "BT",
    "/F1 12 Tf",
    "50 790 Td",
    "16 TL",
    ...lines.map((line, index) =>
      index === 0 ? `(${escapePdf(line)}) Tj` : `T* (${escapePdf(line)}) Tj`,
    ),
    "ET",
  ].join("\n");

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];

  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => {
    pdf += `${offset.toString().padStart(10, "0")} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new TextEncoder().encode(pdf);
}

function escapePdf(value: string) {
  return value.replaceAll("\\", "\\\\").replaceAll("(", "\\(").replaceAll(")", "\\)");
}
