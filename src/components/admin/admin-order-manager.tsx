"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

type AdminOrderManagerProps = {
  orderId: string;
  initialStatus: string;
  initialTrackingNumber: string | null;
};

const statuses = [
  "pending_payment",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
];

export function AdminOrderManager({
  orderId,
  initialStatus,
  initialTrackingNumber,
}: AdminOrderManagerProps) {
  const [status, setStatus] = useState(initialStatus);
  const [trackingNumber, setTrackingNumber] = useState(initialTrackingNumber ?? "");
  const [message, setMessage] = useState<string | null>(null);

  async function save() {
    setMessage(null);
    const response = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, trackingNumber, provider: "acs" }),
    });

    setMessage(response.ok ? "Saved" : "Could not save changes");
  }

  return (
    <div className="grid gap-3 sm:grid-cols-[180px_1fr_auto]">
      <select
        className="h-10 rounded-md border border-stone-300 bg-white px-3 text-sm"
        value={status}
        onChange={(event) => setStatus(event.target.value)}
      >
        {statuses.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <input
        className="h-10 rounded-md border border-stone-300 px-3 text-sm"
        placeholder="Tracking number"
        value={trackingNumber}
        onChange={(event) => setTrackingNumber(event.target.value)}
      />
      <Button type="button" size="sm" onClick={save}>
        Save
      </Button>
      {message && <p className="text-sm text-stone-500 sm:col-span-3">{message}</p>}
    </div>
  );
}
