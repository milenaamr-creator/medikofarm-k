import { NextResponse } from "next/server";
import { logAdminAction } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{ reviewId: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  await requireAdmin("en");
  const { reviewId } = await context.params;
  const body = (await request.json()) as { approved: boolean };
  const supabase = await createClient();
  const { error } = await supabase
    .from("reviews")
    .update({ is_approved: body.approved })
    .eq("id", reviewId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminAction({
    action: body.approved ? "review.approve" : "review.reject",
    entityType: "review",
    entityId: reviewId,
  });

  return NextResponse.json({ ok: true });
}
