import type { Promo, Settings } from "@/lib/types";

export interface Totals {
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
}

/**
 * What the shopper sees while browsing. The database works the same sum out
 * again from its own prices when the order is placed (see place_order).
 */
export function getTotals(
  subtotal: number,
  settings: Pick<Settings, "shippingFee" | "freeShippingFrom">,
  promo: Promo | null,
): Totals {
  const discount =
    promo && subtotal >= promo.minOrder
      ? Math.round((subtotal * promo.percent) / 100)
      : 0;
  const free =
    settings.freeShippingFrom !== null && subtotal >= settings.freeShippingFrom;
  const shipping = subtotal === 0 || free ? 0 : settings.shippingFee;
  return {
    subtotal,
    discount,
    shipping,
    total: subtotal - discount + shipping,
  };
}

/** The most of one bag and colour that a single order can hold. */
export const MAX_PER_LINE = 10;
