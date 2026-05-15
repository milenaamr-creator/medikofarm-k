"use client";

import { useState, type FormEvent } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ReviewForm({ productId }: { productId: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const [rating, setRating] = useState(5);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId,
        rating,
        title: String(form.get("title") || ""),
        body: String(form.get("body") || ""),
      }),
    });
    const result = (await response.json()) as { error?: string };
    setMessage(response.ok ? "Review submitted for moderation." : result.error ?? "Could not submit review.");
  }

  return (
    <form className="mt-6 border-t border-stone-200 pt-6" onSubmit={submit}>
      <h3 className="font-black">Write a verified review</h3>
      <div className="mt-3 flex gap-2">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            className="text-emerald-800"
            onClick={() => setRating(value)}
            aria-label={`${value} stars`}
          >
            <Star className={value <= rating ? "h-5 w-5 fill-current" : "h-5 w-5"} />
          </button>
        ))}
      </div>
      <input
        className="mt-4 h-10 w-full rounded-md border border-stone-300 px-3"
        name="title"
        placeholder="Review title"
        required
      />
      <textarea
        className="mt-3 min-h-24 w-full rounded-md border border-stone-300 p-3"
        name="body"
        placeholder="Your experience"
        required
      />
      <Button className="mt-3" type="submit">Submit review</Button>
      {message && <p className="mt-3 text-sm text-stone-600">{message}</p>}
    </form>
  );
}
