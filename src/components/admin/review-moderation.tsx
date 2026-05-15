"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function ReviewModeration({ reviewId }: { reviewId: string }) {
  const [message, setMessage] = useState<string | null>(null);

  async function moderate(approved: boolean) {
    const response = await fetch(`/api/admin/reviews/${reviewId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approved }),
    });
    setMessage(response.ok ? "Updated" : "Could not update");
  }

  return (
    <div className="mt-3 flex items-center gap-2">
      <Button size="sm" type="button" onClick={() => moderate(true)}>Approve</Button>
      <Button size="sm" variant="secondary" type="button" onClick={() => moderate(false)}>Reject</Button>
      {message && <span className="text-sm text-stone-500">{message}</span>}
    </div>
  );
}
