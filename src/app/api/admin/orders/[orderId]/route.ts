import { NextResponse } from "next/server";
import { logAdminAction } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth";
import { buildTrackingUrl } from "@/lib/shipping";
import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{ orderId: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  await requireAdmin("en");
  const { orderId } = await context.params;
  const body = (await request.json()) as {
    status: string;
    trackingNumber?: string;
    provider?: "acs" | "box_now" | "manual";
  };

  const supabase = await createClient();
  const trackingUrl = buildTrackingUrl(body.provider ?? "acs", body.trackingNumber ?? null);

  const { error } = await supabase
    .from("orders")
    .update({
      status: body.status,
      tracking_number: body.trackingNumber || null,
      tracking_url: trackingUrl,
    })
    .eq("id", orderId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase
    .from("shipping")
    .update({
      tracking_number: body.trackingNumber || null,
      tracking_url: trackingUrl,
    })
    .eq("order_id", orderId);

  await logAdminAction({
    action: "order.update_status_tracking",
    entityType: "order",
    entityId: orderId,
    metadata: { status: body.status, trackingNumber: body.trackingNumber ?? null },
  });

  return NextResponse.json({ ok: true });
}
