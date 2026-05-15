import { createClient } from "@/lib/supabase/server";

export type ProductReview = {
  id: string;
  rating: number;
  title: string | null;
  body: string | null;
  created_at: string;
};

export async function getProductReviews(productId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("id,rating,title,body,created_at")
    .eq("product_id", productId)
    .eq("is_approved", true)
    .order("created_at", { ascending: false });

  if (error || !data) {
    return [];
  }

  return data as ProductReview[];
}

export async function userCanReviewProduct(profileId: string, productId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("orders")
    .select("id,order_items!inner(product_id)")
    .eq("profile_id", profileId)
    .in("status", ["paid", "processing", "shipped", "delivered"])
    .eq("order_items.product_id", productId)
    .limit(1);

  return Boolean(data?.length);
}

export async function getPendingReviews() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("id,rating,title,body,created_at,products(sku,product_translations(name,locale)),profiles(email)")
    .eq("is_approved", false)
    .order("created_at", { ascending: false });

  if (error || !data) {
    return [];
  }

  return data;
}
