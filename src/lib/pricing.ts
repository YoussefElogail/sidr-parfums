export interface Buy2Get1Summary {
  enabled: boolean;
  totalUnits: number;
  freeItemsCount: number;
  discountEgp: number;
  unitsNeededForNextFree: number;
  hasBundleDiscount: boolean;
}

/**
 * Computes automatic "Buy 2 Get 1 Free" discount:
 * Every group of 3 units in the bag makes the cheapest unit free.
 */
export function calculateBuy2Get1DiscountEgp(
  items: Array<{ unitPriceEgp: number; quantity: number }>,
  enabled: boolean
): Buy2Get1Summary {
  const unitPrices: number[] = [];
  for (const item of items) {
    const qty = Math.max(0, Math.floor(item.quantity));
    for (let i = 0; i < qty; i++) {
      unitPrices.push(item.unitPriceEgp);
    }
  }

  const totalUnits = unitPrices.length;
  if (!enabled || totalUnits === 0) {
    return {
      enabled,
      totalUnits,
      freeItemsCount: 0,
      discountEgp: 0,
      unitsNeededForNextFree: totalUnits === 0 ? 3 : 3 - (totalUnits % 3),
      hasBundleDiscount: false,
    };
  }

  const freeItemsCount = Math.floor(totalUnits / 3);
  const sortedAsc = [...unitPrices].sort((a, b) => a - b);
  const discountRaw = sortedAsc
    .slice(0, freeItemsCount)
    .reduce((sum, p) => sum + p, 0);
  const discountEgp = Math.round(discountRaw * 100) / 100;
  const remainder = totalUnits % 3;
  const unitsNeededForNextFree = remainder === 0 ? 3 : 3 - remainder;

  return {
    enabled: true,
    totalUnits,
    freeItemsCount,
    discountEgp,
    unitsNeededForNextFree,
    hasBundleDiscount: freeItemsCount > 0 && discountEgp > 0,
  };
}
