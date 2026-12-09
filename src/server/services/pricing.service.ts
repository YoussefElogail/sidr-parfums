import type { CouponDTO, CurrencyCode, StoreSettingsDTO } from "@/types/store";

/**
 * Converts an EGP base amount to the requested display/checkout currency.
 */
export function convertFromEgp(
  amountEgp: number,
  currency: CurrencyCode,
  settings: StoreSettingsDTO
): number {
  const rate = settings.currencyRates[currency] ?? 1;
  return Math.round(amountEgp * rate * 100) / 100;
}

export function calculateShippingFeeEgp(
  country: string,
  subtotalAfterDiscountEgp: number,
  settings: StoreSettingsDTO
): number {
  if (subtotalAfterDiscountEgp >= settings.freeShippingMin) {
    return 0;
  }
  const normalizedCountry = country.toUpperCase();
  return settings.shippingFees[normalizedCountry] ?? settings.shippingFees.EG ?? 95;
}

export function computeCouponDiscountEgp(
  coupon: CouponDTO,
  subtotalEgp: number
): number {
  if (coupon.discountType === "PERCENT") {
    const raw = (subtotalEgp * coupon.discountValue) / 100;
    return Math.min(subtotalEgp, Math.round(raw * 100) / 100);
  }
  return Math.min(subtotalEgp, coupon.discountValue);
}

export function calculateOrderTotalsEgp(params: {
  subtotalEgp: number;
  country: string;
  coupon: CouponDTO | null;
  settings: StoreSettingsDTO;
}) {
  const discountEgp = params.coupon
    ? computeCouponDiscountEgp(params.coupon, params.subtotalEgp)
    : 0;
  const netSubtotal = Math.max(0, params.subtotalEgp - discountEgp);
  const shippingFeeEgp = calculateShippingFeeEgp(
    params.country,
    netSubtotal,
    params.settings
  );
  const totalEgp = Math.round((netSubtotal + shippingFeeEgp) * 100) / 100;

  return {
    subtotalEgp: Math.round(params.subtotalEgp * 100) / 100,
    discountEgp,
    shippingFeeEgp,
    totalEgp,
    freeShippingRemainingEgp: Math.max(
      0,
      Math.round((params.settings.freeShippingMin - netSubtotal) * 100) / 100
    ),
  };
}
