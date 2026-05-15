import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { userCanReviewProduct } from "@/lib/reviews";
import { createClient } from "@/lib/supabase/server";

type ReviewPayload = {
  productId: string;
  rating: number;
  title: string;
  body: string;
};

export async function POST(request: Request) {
  const { user } = await requireUser("en");
  const body = (await request.json()) as ReviewPayload;
  const canReview = await userCanReviewProduct(user.id, body.productId);

  if (!canReview) {
    return NextResponse.json({ error: "Only verified purchasers can review this product." }, { status: 403 });
  }

  const supabase = await createClient();
  const { error } = await supabase.from("reviews").insert({
    profile_id: user.id,
    product_id: body.productId,
    rating: Math.min(5, Math.max(1, Math.floor(body.rating))),
    title: body.title,
    body: body.body,
    is_approved: false,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
