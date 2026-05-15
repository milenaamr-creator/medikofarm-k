import { freeShippingThresholdCents } from "@/lib/constants";

export type ShippingQuote = {
  countryCode: string;
  provider: "acs" | "box_now" | "manual";
  costCents: number;
  trackingUrl: string | null;
};

const countryRatesCents: Record<string, number> = {
  BG: 390,
  GR: 590,
  RO: 690,
  DE: 990,
  FR: 1090,
};

export function quoteShipping(subtotalCents: number, countryCode: string): ShippingQuote {
  const normalizedCountry = countryCode.trim().toUpperCase();
  const provider = normalizedCountry === "BG" ? "box_now" : "acs";

  if (subtotalCents >= freeShippingThresholdCents) {
    return {
      countryCode: normalizedCountry,
      provider,
      costCents: 0,
      trackingUrl: buildTrackingUrl(provider, null),
    };
  }

  return {
    countryCode: normalizedCountry,
    provider,
    costCents: countryRatesCents[normalizedCountry] ?? 1290,
    trackingUrl: buildTrackingUrl(provider, null),
  };
}

export function buildTrackingUrl(provider: ShippingQuote["provider"], trackingNumber: string | null) {
  if (!trackingNumber) {
    return null;
  }

  if (provider === "box_now") {
    return `https://boxnow.bg/track/${encodeURIComponent(trackingNumber)}`;
  }

  if (provider === "acs") {
    return `https://www.acscourier.net/en/track-and-trace?code=${encodeURIComponent(trackingNumber)}`;
  }

  return null;
}
