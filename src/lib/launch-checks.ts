import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type LaunchCheck = {
  label: string;
  status: "pass" | "warn" | "fail";
  detail: string;
};

export async function getLaunchChecks(): Promise<LaunchCheck[]> {
  const checks: LaunchCheck[] = [];
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  checks.push({
    label: "Stripe live mode",
    status: process.env.STRIPE_SECRET_KEY?.startsWith("sk_live_") ? "pass" : "warn",
    detail: "Production should use sk_live_ keys. Test keys are blocked when NODE_ENV=production.",
  });

  checks.push({
    label: "Stripe webhook",
    status: process.env.STRIPE_WEBHOOK_SECRET ? "pass" : "fail",
    detail: "Configure checkout.session.completed webhook to /api/webhooks/stripe.",
  });

  checks.push({
    label: "Email delivery",
    status: process.env.RESEND_API_KEY || process.env.SENDGRID_API_KEY ? "pass" : "warn",
    detail: "Configure Resend or SendGrid and verify EMAIL_FROM domain authentication.",
  });

  checks.push({
    label: "Public site URL",
    status: process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://") ? "pass" : "warn",
    detail: "Production should use an HTTPS canonical domain.",
  });

  if (!hasSupabaseEnv()) {
    return [
      ...checks,
      {
        label: "Supabase connection",
        status: "fail",
        detail: "Supabase environment variables are missing.",
      },
    ];
  }

  const supabase = await createClient();
  const [{ count: productCount }, { count: adminCount }] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "admin"),
  ]);

  checks.push({
    label: "Active products",
    status: productCount && productCount > 0 ? "pass" : "fail",
    detail: productCount ? `${productCount} active products found.` : "No active products found.",
  });

  checks.push({
    label: "Admin account",
    status: adminCount && adminCount > 0 ? "pass" : "fail",
    detail: adminCount ? `${adminCount} admin account(s) found.` : "No admin profile found.",
  });

  try {
    const response = await fetch(`${siteUrl}/sitemap.xml`, { cache: "no-store" });
    checks.push({
      label: "Sitemap",
      status: response.ok ? "pass" : "warn",
      detail: response.ok ? "Sitemap is accessible." : "Sitemap did not return a successful response.",
    });
  } catch {
    checks.push({
      label: "Sitemap",
      status: "warn",
      detail: "Sitemap could not be checked from the server environment.",
    });
  }

  checks.push({
    label: "SSL and domain",
    status: "warn",
    detail: "Verify DNS, HTTPS certificate, www/non-www redirects, and Vercel production domain manually.",
  });

  return checks;
}
