"use client";

import React, { useState } from "react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/data/products";
import { PROMO, Totals } from "@/data/site";

export function TotalsList({ totals }: { totals: Totals }) {
  return (
    <dl className="grid grid-cols-[1fr_auto] gap-y-2">
      <dt>Subtotal</dt>
      <dd className="text-right">{formatINR(totals.subtotal)}</dd>
      {totals.discount > 0 && (
        <>
          <dt>
            Discount ({PROMO.code}, {PROMO.percent}% off)
          </dt>
          <dd className="text-right text-brand-700">
            −{formatINR(totals.discount)}
          </dd>
        </>
      )}
      <dt>Shipping</dt>
      <dd className="text-right">
        {totals.shipping === 0 ? "Free" : formatINR(totals.shipping)}
      </dd>
      <dt className="pt-3 mt-1 border-t border-brand-200 text-lg font-semibold">
        Total
      </dt>
      <dd className="pt-3 mt-1 border-t border-brand-200 text-lg font-semibold text-right">
        {formatINR(totals.total)}
      </dd>
    </dl>
  );
}

export function PromoForm() {
  const { promoApplied, setPromoApplied } = useStore();
  const [error, setError] = useState("");

  if (promoApplied) {
    return (
      <p className="flex items-center justify-between gap-3">
        <span>
          <strong>{PROMO.code}</strong> applied
        </span>
        <button
          type="button"
          onClick={() => setPromoApplied(false)}
          className="link py-2"
        >
          Remove code
        </button>
      </p>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const code = String(new FormData(e.currentTarget).get("promo") ?? "");
        if (code.trim().toUpperCase() === PROMO.code) {
          setError("");
          setPromoApplied(true);
        } else {
          setError("That code isn't valid. Check the spelling and try again.");
        }
      }}
    >
      <label htmlFor="promo" className="block font-medium mb-1.5">
        Discount code
      </label>
      <div className="flex gap-2">
        <input
          id="promo"
          name="promo"
          autoComplete="off"
          autoCapitalize="characters"
          aria-describedby="promo-error"
          className="field"
        />
        <button type="submit" className="btn btn-line">
          Apply
        </button>
      </div>
      <p id="promo-error" role="alert" className="text-[#b3261e] mt-1.5">
        {error}
      </p>
    </form>
  );
}
