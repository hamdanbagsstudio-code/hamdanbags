"use client";

import React from "react";
import Link from "next/link";
import CartLines from "@/components/CartLines";
import EmptyState from "@/components/EmptyState";
import { PromoForm, TotalsList } from "@/components/OrderSummary";
import { useStore } from "@/context/StoreContext";

export default function CartView() {
  const { ready, cart, totals, promo } = useStore();

  return (
    <div className="wrap py-8 sm:py-12 min-h-96">
      {ready &&
        (cart.length === 0 ? (
          <EmptyState
            title="Your bag is empty"
            text="Bags you add will wait for you here."
          />
        ) : (
          <div className="grid lg:grid-cols-[1.5fr_1fr] gap-8 lg:gap-14 items-start">
            <CartLines />
            <aside
              aria-label="Order summary"
              className="bg-brand-50 bag-shape p-6 sm:p-8 space-y-6 lg:sticky lg:top-28"
            >
              <h2 className="title-md">Order summary</h2>
              <PromoForm />
              <TotalsList totals={totals} promo={promo} />
              <Link href="/checkout" className="btn w-full">
                Go to checkout
              </Link>
              <p className="text-center">
                <Link href="/shop" className="link">
                  Keep shopping
                </Link>
              </p>
            </aside>
          </div>
        ))}
    </div>
  );
}
