import { headers } from "next/headers";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createConfirmedOrder, type PreparedOrder } from "@/lib/order-create";
import { getStripe } from "@/lib/payments/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    return NextResponse.json({ error: "Webhook secret missing" }, { status: 500 });
  }

  const body = await request.text();
  const signature = (await headers()).get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type !== "checkout.session.completed") {
    return NextResponse.json({ received: true });
  }

  const session = event.data.object;
  const intentId = session.metadata?.checkout_intent_id;

  if (!intentId || session.payment_status !== "paid") {
    return NextResponse.json({ received: true });
  }

  const supabase = createAdminClient();
  const { data: intent, error } = await supabase
    .from("checkout_intents")
    .select("*")
    .eq("id", intentId)
    .single();

  if (error || !intent || intent.order_id) {
    return NextResponse.json({ received: true });
  }

  const order = await createConfirmedOrder(supabase, intent.payload as PreparedOrder, {
    paymentStatus: "paid",
    orderStatus: "paid",
    providerReference: session.id,
  });

  await supabase
    .from("checkout_intents")
    .update({ status: "paid", order_id: order.orderId, provider_reference: session.id })
    .eq("id", intentId);

  return NextResponse.json({ received: true });
}
