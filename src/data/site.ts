/** Shop-wide details. Change them here and every page follows. */
export const SITE = {
  name: "Hamdan Bags Studio",
  tagline: "Your bag, your story",
  email: "concierge@hamdanbags.com",
  hours: "Monday to Saturday, 10 am to 7 pm IST",
  /** Instagram profile URL. The link appears on the site once this is set. */
  instagram: "",
};

export const FREE_SHIPPING_FROM = 5000;
export const SHIPPING_FEE = 250;
export const PROMO = { code: "BLUSH10", percent: 10 };

export interface Totals {
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
}

export function getTotals(subtotal: number, promoApplied: boolean): Totals {
  const discount = promoApplied
    ? Math.round((subtotal * PROMO.percent) / 100)
    : 0;
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}
