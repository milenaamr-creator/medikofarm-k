import { createClient } from "@/lib/supabase/server";

export type OrderSummary = {
  id: string;
  order_number: string;
  status: string;
  total_cents: number;
  tracking_number: string | null;
  tracking_url: string | null;
  created_at: string;
  payments: Array<{ provider: string; status: string }>;
  invoices: Array<{ invoice_number: string; pdf_storage_path: string | null }>;
};

export async function getUserOrders(profileId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select("id,order_number,status,total_cents,tracking_number,tracking_url,created_at,payments(provider,status),invoices(invoice_number,pdf_storage_path)")
    .eq("profile_id", profileId)
    .order("created_at", { ascending: false });

  if (error || !data) {
    return [];
  }

  return data as unknown as OrderSummary[];
}

export async function getUserOrder(profileId: string, orderId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*,order_items(*),payments(*),shipping(*),invoices(*)")
    .eq("profile_id", profileId)
    .eq("id", orderId)
    .single();

  if (error) {
    return null;
  }

  return data;
}

export async function getAllOrders() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select("id,order_number,status,total_cents,customer_email,tracking_number,tracking_url,created_at,payments(provider,status)")
    .order("created_at", { ascending: false });

  if (error || !data) {
    return [];
  }

  return data;
}
