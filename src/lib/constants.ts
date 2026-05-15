export const locales = ["en", "bg"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export const currency = "EUR";

export const freeShippingThresholdCents = 3500;

export const productTypes = ["liquid", "powder", "capsule", "bundle"] as const;

export const profileRoles = [
  "customer",
  "wholesale_pending",
  "wholesale_approved",
  "admin",
] as const;

export type ProfileRole = (typeof profileRoles)[number];

export const orderStatuses = [
  "draft",
  "pending_payment",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
] as const;
