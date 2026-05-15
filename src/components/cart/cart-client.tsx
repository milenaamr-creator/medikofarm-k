"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useMemo, useSyncExternalStore } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";
import { readCart, writeCart, type CartItem } from "@/components/catalog/add-to-cart-button";

export function CartClient({ locale }: { locale: string }) {
  const cartSnapshot = useSyncExternalStore(
    subscribeToCart,
    getCartSnapshot,
    getServerSnapshot,
  );
  const items = useMemo<CartItem[]>(() => JSON.parse(cartSnapshot), [cartSnapshot]);

  const totalCents = useMemo(
    () => items.reduce((total, item) => total + item.priceCents * item.quantity, 0),
    [items],
  );

  function updateQuantity(id: string, quantity: number) {
    const next = items
      .map((item) => (item.id === id ? { ...item, quantity } : item))
      .filter((item) => item.quantity > 0);
    writeCart(next);
  }

  function removeItem(id: string) {
    const next = items.filter((item) => item.id !== id);
    writeCart(next);
  }

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-stone-200 bg-white p-8 text-center">
        <h2 className="text-xl font-black">Your cart is empty</h2>
        <p className="mt-2 text-sm text-stone-600">Add products from the catalog to start an order.</p>
        <Link href={`/${locale}/products`} className={buttonVariants({ className: "mt-5" })}>
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="grid gap-4 rounded-lg border border-stone-200 bg-white p-5 sm:grid-cols-[1fr_auto]"
          >
            <div>
              <Link href={`/${locale}/product/${item.slug}`} className="text-lg font-black">
                {item.name}
              </Link>
              <p className="mt-1 font-mono text-xs text-stone-500">{item.sku}</p>
              <p className="mt-3 text-sm font-bold">{formatMoney(item.priceCents)}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="icon"
                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" aria-hidden />
              </Button>
              <span className="flex h-10 min-w-12 items-center justify-center rounded-md border border-stone-200 bg-stone-50 px-3 text-sm font-black">
                {item.quantity}
              </span>
              <Button
                type="button"
                variant="secondary"
                size="icon"
                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" aria-hidden />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removeItem(item.id)}
                aria-label="Remove item"
              >
                <Trash2 className="h-4 w-4" aria-hidden />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <aside className="h-fit rounded-lg border border-stone-200 bg-white p-6">
        <h2 className="text-xl font-black">Order summary</h2>
        <div className="mt-5 flex items-center justify-between border-t border-stone-200 pt-5">
          <span className="font-semibold">Subtotal</span>
          <span className="text-xl font-black">{formatMoney(totalCents)}</span>
        </div>
        <p className="mt-3 text-sm text-stone-600">
          VAT, discounts, shipping, Stripe, PayPal, COD, and bank transfer are connected in the checkout phase.
        </p>
        <Link href={`/${locale}/checkout`} className={buttonVariants({ className: "mt-5 w-full" })}>
          Continue to checkout
        </Link>
      </aside>
    </div>
  );
}

export function subscribeToCart(callback: () => void) {
  window.addEventListener("medikofarm-k-cart-updated", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("medikofarm-k-cart-updated", callback);
    window.removeEventListener("storage", callback);
  };
}

export function getCartSnapshot() {
  return JSON.stringify(readCart());
}

export function getServerSnapshot() {
  return "[]";
}
