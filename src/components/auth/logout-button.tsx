"use client";

import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export function LogoutButton({ locale }: { locale: string }) {
  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = `/${locale}/login`;
  }

  return (
    <Button variant="secondary" onClick={logout}>
      <LogOut className="h-4 w-4" aria-hidden />
      Logout
    </Button>
  );
}
