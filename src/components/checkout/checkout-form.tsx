"use client";

import { useMemo, useState, useSyncExternalStore, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, Landmark, PackageCheck, WalletCards } from "lucide-react";
import { Button } from "@/components/ui/button";
import { readCart, writeCart } from "@/components/catalog/add-to-cart-button";
import {
  getCartSnapshot,
  getServerSnapshot,
  subscribeToCart,
} from "@/components/cart/cart-client";
import { formatMoney } from "@/lib/money";
import { quoteShipping } from "@/lib/shipping";

type CheckoutFormProps = {
  locale: string;
};

const paymentMethods = [
  { value: "stripe", label: "Stripe card", icon: CreditCard },
  { value: "paypal", label: "PayPal", icon: WalletCards },
  { value: "cash_on_delivery", label: "Cash on delivery", icon: PackageCheck },
  { value: "bank_transfer", label: "Bank transfer", icon: Landmark },
] as const;

export function CheckoutForm({ locale }: CheckoutFormProps) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [countryCode, setCountryCode] = useState("BG");
  const [paymentMethod, setPaymentMethod] =
    useState<(typeof paymentMethods)[number]["value"]>("stripe");
  const cartSnapshot = useSyncExternalStore(
    subscribeToCart,
    getCartSnapshot,
    getServerSnapshot,
  );
  const cartItems = useMemo(() => JSON.parse(cartSnapshot) as ReturnType<typeof readCart>, [cartSnapshot]);

  const subtotalCents = useMemo(
    () => cartItems.reduce((total, item) => total + item.priceCents * item.quantity, 0),
    [cartItems],
  );
  const shipping = quoteShipping(subtotalCents, countryCode);
  const vatCents = Math.round((subtotalCents * 20) / 120);
  const totalCents = subtotalCents + shipping.costCents;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (cartItems.length === 0) {
      setMessage("Your cart is empty.");
      return;
    }

    const form = new FormData(event.currentTarget);
    setIsPending(true);
    setMessage(null);

    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        locale,
        paymentMethod,
        items: cartItems.map((item) => ({ id: item.id, quantity: item.quantity })),
        address: {
          recipientName: String(form.get("recipientName") || ""),
          phone: String(form.get("phone") || ""),
          line1: String(form.get("line1") || ""),
          line2: String(form.get("line2") || ""),
          city: String(form.get("city") || ""),
          postalCode: String(form.get("postalCode") || ""),
          countryCode,
        },
      }),
    });

    const result = (await response.json()) as { error?: string; redirectTo?: string };
    setIsPending(false);

    if (!response.ok || !result.redirectTo) {
      setMessage(result.error ?? "Checkout failed.");
      return;
    }

    writeCart([]);
    router.push(result.redirectTo);
  }

  return (
    <form className="grid gap-6 lg:grid-cols-[1fr_360px]" onSubmit={handleSubmit}>
      <div className="space-y-4 rounded-lg border border-stone-200 bg-white p-6">
        <h2 className="text-xl font-black">Shipping address</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput name="recipientName" label="Recipient name" required />
          <TextInput name="phone" label="Phone" required />
          <TextInput name="line1" label="Address line 1" required className="sm:col-span-2" />
          <TextInput name="line2" label="Address line 2" className="sm:col-span-2" />
          <TextInput name="city" label="City" required />
          <TextInput name="postalCode" label="Postal code" required />
          <label className="block sm:col-span-2">
            <span className="text-sm font-semibold text-stone-700">Country</span>
            <select
              className="mt-2 h-11 w-full rounded-md border border-stone-300 bg-white px-3"
              value={countryCode}
              onChange={(event) => setCountryCode(event.target.value)}
            >
              <option value="BG">Bulgaria</option>
              <option value="GR">Greece</option>
              <option value="RO">Romania</option>
              <option value="DE">Germany</option>
              <option value="FR">France</option>
            </select>
          </label>
        </div>

        <div className="border-t border-stone-200 pt-5">
          <h2 className="text-xl font-black">Payment method</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {paymentMethods.map((method) => (
              <label
                key={method.value}
                className="flex cursor-pointer items-center gap-3 rounded-md border border-stone-200 p-3"
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method.value}
                  checked={paymentMethod === method.value}
                  onChange={() => setPaymentMethod(method.value)}
                />
                <method.icon className="h-4 w-4 text-emerald-800" aria-hidden />
                <span className="text-sm font-semibold">{method.label}</span>
              </label>
            ))}
          </div>
        </div>

        {message && <p className="rounded-md bg-stone-100 p-3 text-sm text-stone-700">{message}</p>}
      </div>

      <aside className="h-fit rounded-lg border border-stone-200 bg-white p-6">
        <h2 className="text-xl font-black">Order total</h2>
        <SummaryRow label="Subtotal" value={formatMoney(subtotalCents)} />
        <SummaryRow label="VAT included" value={formatMoney(vatCents)} />
        <SummaryRow label="Shipping" value={formatMoney(shipping.costCents)} />
        <div className="mt-5 flex items-center justify-between border-t border-stone-200 pt-5">
          <span className="font-black">Total</span>
          <span className="text-xl font-black">{formatMoney(totalCents)}</span>
        </div>
        <p className="mt-3 text-xs leading-5 text-stone-500">
          Free shipping applies automatically over EUR 35.
        </p>
        <Button className="mt-5 w-full" disabled={isPending || cartItems.length === 0} type="submit">
          Create order
        </Button>
      </aside>
    </form>
  );
}

function TextInput({
  label,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className={className}>
      <span className="text-sm font-semibold text-stone-700">{label}</span>
      <input className="mt-2 h-11 w-full rounded-md border border-stone-300 px-3" {...props} />
    </label>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="mt-4 flex items-center justify-between text-sm">
      <span className="text-stone-600">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}
