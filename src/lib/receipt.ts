import type { Totals } from "@/lib/totals";
import type { Promo } from "@/lib/types";

/** Kept in this browser tab only, for the page shown after checkout. */
export const ORDER_KEY = "hamdan-last-order";

export interface OrderReceipt {
  number: string;
  firstName: string;
  address: string[];
  items: { name: string; color: string; quantity: number; amount: number }[];
  totals: Totals;
  promo: Pick<Promo, "code" | "percent"> | null;
}
