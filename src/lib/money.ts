import { currency } from "@/lib/constants";

export function formatMoney(cents: number) {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
  }).format(cents / 100);
}
