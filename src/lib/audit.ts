import { createClient } from "@/lib/supabase/server";

export async function logAdminAction({
  action,
  entityType,
  entityId,
  metadata = {},
}: {
  action: string;
  entityType: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  await supabase.from("admin_audit_logs").insert({
    actor_id: user?.id ?? null,
    action,
    entity_type: entityType,
    entity_id: entityId ?? null,
    metadata,
  });
}
