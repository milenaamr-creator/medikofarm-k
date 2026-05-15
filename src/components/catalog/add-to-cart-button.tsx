"use client";

import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ProductCard } from "@/lib/catalog";

export type CartItem = {
  id: string;
  name: string;
  slug: string;
  sku: string;
  priceCents: number;
  quantity: number;
};

const cartKey = "medikofarm-k-cart";

export function readCart(): CartItem[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const parsed = JSON.parse(window.localStorage.getItem(cartKey) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeCart(items: CartItem[]) {
  window.localStorage.setItem(cartKey, JSON.stringify(items));
  window.dispatchEvent(new Event("medikofarm-k-cart-updated"));
}

export function AddToCartButton({ product }: { product: ProductCard }) {
  function addToCart() {
    const current = readCart();
    const existing = current.find((item) => item.id === product.id);
    const next = existing
      ? current.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        )
      : [
          ...current,
          {
            id: product.id,
            name: product.name,
            slug: product.slug,
            sku: product.sku,
            priceCents: product.priceCents,
            quantity: 1,
          },
        ];

    writeCart(next);
  }

  return (
    <Button type="button" onClick={addToCart}>
      <ShoppingBag className="h-4 w-4" aria-hidden />
      Add to cart
    </Button>
  );
}
