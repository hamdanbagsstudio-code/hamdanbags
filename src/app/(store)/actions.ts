"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { allow, allowInMemory, visitorKey } from "@/lib/rateLimit";
import { STATES } from "@/lib/states";
import { findPromo, getStore } from "@/lib/store";
import { MAX_PER_LINE } from "@/lib/totals";
import type { PlacedOrder, Promo } from "@/lib/types";

const SLOW_DOWN = "Too many tries. Please wait a few minutes and try again.";

export async function checkPromo(
  code: string,
): Promise<{ promo: Promo } | { error: string }> {
  if (!allowInMemory(`promo:${await visitorKey()}`, 20, 600)) {
    return { error: SLOW_DOWN };
  }
  const promo =
    typeof code === "string" && code.length <= 40
      ? findPromo(await getStore(), code)
      : null;
  return promo
    ? { promo }
    : { error: "That code isn't valid. Check the spelling and try again." };
}

const text = (max: number) => z.string().trim().min(1).max(max);

const Order = z.object({
  requestId: z.uuid(),
  items: z
    .array(
      z.object({
        id: z
          .int()
          .positive()
          .max(2 ** 31 - 1),
        color: text(60),
        qty: z.int().min(1).max(MAX_PER_LINE),
      }),
    )
    .min(1)
    .max(30),
  promo: z.string().max(40).nullable(),
  expectedTotal: z.int().min(0).max(100_000_000),
  email: z.email().max(200),
  phone: z.string().regex(/^[6-9]\d{9}$/),
  firstName: text(60),
  lastName: text(60),
  address1: text(200),
  address2: z.string().trim().max(200),
  city: text(80),
  pin: z.string().regex(/^[1-9]\d{5}$/),
  state: z.enum(STATES as [string, ...string[]]),
});

export type OrderInput = z.input<typeof Order>;

export type OrderResult =
  | { order: PlacedOrder }
  /** stale: the shopper's bag is out of date and should be reloaded. */
  | { error: string; stale?: boolean };

export async function placeOrder(input: OrderInput): Promise<OrderResult> {
  const parsed = Order.safeParse(input);
  if (!parsed.success) {
    return {
      error: "Some details are missing or not valid. Please check the form.",
    };
  }
  const o = parsed.data;

  // Checked against the cached shop first, so junk never reaches the database.
  const { products } = await getStore();
  const known = o.items.every((i) =>
    products.some(
      (p) => p.id === i.id && p.colors.some((c) => c.name === i.color),
    ),
  );
  const gone = {
    error:
      "A bag in your order is no longer available. We've updated your bag, so please check it.",
    stale: true,
  };
  if (!known) return gone;

  const visitor = await visitorKey();
  if (!(await allow(`order:${visitor}`, 8, 3600))) return { error: SLOW_DOWN };

  const customer = {
    name: `${o.firstName} ${o.lastName}`,
    email: o.email,
    phone: o.phone,
    address: {
      line1: o.address1,
      line2: o.address2,
      city: o.city,
      state: o.state,
      pin: o.pin,
    },
  };

  try {
    const sql = db();
    const [{ result }] = await sql`
      select place_order(${o.requestId}, ${JSON.stringify(customer)}::jsonb,
                         ${JSON.stringify(o.items)}::jsonb, ${o.promo},
                         ${o.expectedTotal}) as result`;
    switch (result.error) {
      case undefined:
        return { order: result as PlacedOrder };
      case "stock":
        return {
          error: `There aren't enough left of ${result.item}. Please lower the quantity.`,
          stale: true,
        };
      case "promo":
        return {
          error: "Your discount code no longer applies. Remove it to continue.",
        };
      case "total":
        return {
          error:
            "A price changed while you were shopping. Please check the new total and try again.",
          stale: true,
        };
      default:
        return gone;
    }
  } catch (error) {
    console.error("placeOrder failed", error);
    return { error: "We couldn't save your order. Please try again." };
  }
}
