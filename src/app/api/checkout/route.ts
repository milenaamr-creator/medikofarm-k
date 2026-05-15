import { NextResponse } from "next/server";
import { createConfirmedOrder, type PreparedLine } from "@/lib/order-create";
import { assertLiveStripeMode, getStripe } from "@/lib/payments/stripe";
import { quoteShipping } from "@/lib/shipping";
import { createClient } from "@/lib/supabase/server";

type CheckoutItem = {
  id: string;
  quantity: number;
};

type CheckoutBody = {
  locale: string;
  items: CheckoutItem[];
  paymentMethod: "stripe" | "paypal" | "cash_on_delivery" | "bank_transfer";
  address: {
    recipientName: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    postalCode: string;
    countryCode: string;
  };
};

export async function POST(request: Request) {
  const body = (await request.json()) as CheckoutBody;
  const locale = body.locale || "en";
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Login required" }, { status: 401 });
  }

  const lines = await prepareLines(supabase, body.items, locale);

  if (lines.length === 0) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }

  const prepared = {
    profileId: user.id,
    customerEmail: user.email!,
    paymentMethod: body.paymentMethod,
    address: body.address,
    lines,
  };

  if (body.paymentMethod === "cash_on_delivery" || body.paymentMethod === "bank_transfer") {
    const order = await createConfirmedOrder(supabase, prepared, {
      paymentStatus: "manual_review",
      orderStatus: "pending_payment",
    });

    return NextResponse.json({
      orderId: order.orderId,
      redirectTo: `/${locale}/account/orders/${order.orderId}`,
    });
  }

  if (body.paymentMethod === "stripe") {
    assertLiveStripeMode();
    const stripe = getStripe();
    const subtotalCents = lines.reduce((total, line) => total + line.totalCents, 0);
    const shipping = quoteShipping(subtotalCents, body.address.countryCode);
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;

    const { data: intent, error: intentError } = await supabase
      .from("checkout_intents")
      .insert({
        profile_id: user.id,
        provider: "stripe",
        status: "pending",
        payload: prepared,
      })
      .select("id")
      .single();

    if (intentError || !intent) {
      return NextResponse.json({ error: intentError?.message ?? "Checkout intent failed" }, { status: 500 });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: user.email!,
      client_reference_id: intent.id,
      metadata: {
        checkout_intent_id: intent.id,
      },
      line_items: [
        ...lines.map((line) => ({
          quantity: line.quantity,
          price_data: {
            currency: "eur",
            unit_amount: line.unitPriceCents,
            product_data: {
              name: line.name,
              metadata: { sku: line.sku },
            },
          },
        })),
        ...(shipping.costCents > 0
          ? [
              {
                quantity: 1,
                price_data: {
                  currency: "eur",
                  unit_amount: shipping.costCents,
                  product_data: { name: "Shipping" },
                },
              },
            ]
          : []),
      ],
      success_url: `${siteUrl}/${locale}/account/orders?payment=stripe_success`,
      cancel_url: `${siteUrl}/${locale}/checkout?payment=cancelled`,
    });

    await supabase
      .from("checkout_intents")
      .update({ provider_reference: session.id })
      .eq("id", intent.id);

    return NextResponse.json({ redirectTo: session.url });
  }

  const { data: intent, error: intentError } = await supabase
    .from("checkout_intents")
    .insert({
      profile_id: user.id,
      provider: "paypal",
      status: "pending",
      payload: prepared,
    })
    .select("id")
    .single();

  if (intentError || !intent) {
    return NextResponse.json({ error: intentError?.message ?? "PayPal checkout intent failed" }, { status: 500 });
  }

  return NextResponse.json({
    error: "PayPal live capture endpoint is ready for credentials, but redirect flow is not enabled yet.",
  }, { status: 501 });
}

async function prepareLines(
  supabase: Awaited<ReturnType<typeof createClient>>,
  items: CheckoutItem[],
  locale: string,
) {
  const normalizedItems = items
    .map((item) => ({ id: item.id, quantity: Math.max(1, Math.floor(item.quantity)) }))
    .filter((item) => item.id && item.quantity > 0);

  if (normalizedItems.length === 0) {
    return [];
  }

  const productIds = normalizedItems.map((item) => item.id);
  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("id,sku,retail_price_cents,vat_rate,stock_quantity,product_translations(name,locale)")
    .in("id", productIds)
    .eq("is_active", true);

  if (productsError || !products || products.length !== normalizedItems.length) {
    throw new Error("Some products are no longer available.");
  }

  return normalizedItems.map((item): PreparedLine => {
    const product = products.find((candidate) => candidate.id === item.id)!;
    const name =
      product.product_translations?.find((translation) => translation.locale === locale)?.name ??
      product.product_translations?.[0]?.name ??
      product.sku;
    const unitPriceCents = product.retail_price_cents;
    const totalCents = unitPriceCents * item.quantity;
    const vatRate = Number(product.vat_rate);
    const vatCents = Math.round((totalCents * vatRate) / (100 + vatRate));

    return {
      productId: product.id,
      sku: product.sku,
      name,
      quantity: item.quantity,
      unitPriceCents,
      vatRate,
      totalCents,
      vatCents,
    };
  });
}
