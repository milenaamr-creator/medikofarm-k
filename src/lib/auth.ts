import { redirect } from "next/navigation";
import { type Locale, type ProfileRole } from "@/lib/constants";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  role: ProfileRole;
  loyalty_points: number;
};

export async function getSessionProfile() {
  if (!hasSupabaseEnv()) {
    return { user: null, profile: null };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, profile: null };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id,email,full_name,phone,role,loyalty_points")
    .eq("id", user.id)
    .single();

  return { user, profile: profile as Profile | null };
}

export async function requireUser(locale: Locale, nextPath = `/${locale}/account`) {
  const session = await getSessionProfile();

  if (!session.user) {
    redirect(`/${locale}/login?next=${encodeURIComponent(nextPath)}`);
  }

  return session;
}

export async function requireAdmin(locale: Locale) {
  const session = await requireUser(locale, `/${locale}/admin`);

  if (session.profile?.role !== "admin") {
    redirect(`/${locale}/account?reason=admin_required`);
  }

  return session;
}

export async function requireWholesaleApproved(locale: Locale) {
  const session = await requireUser(locale, `/${locale}/wholesale`);

  if (
    session.profile?.role !== "wholesale_approved" &&
    session.profile?.role !== "admin"
  ) {
    redirect(`/${locale}/account?reason=wholesale_required`);
  }

  return session;
}
