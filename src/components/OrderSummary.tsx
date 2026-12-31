"use client";

import React, { useState } from "react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";
import type { Totals } from "@/lib/totals";
import type { Promo } from "@/lib/types";

export function TotalsList({
  totals,
  promo,
}: {
  totals: Totals;
  promo?: Pick<Promo, "code" | "percent"> | null;
}) {
  return (
    <dl className="grid grid-cols-[1fr_auto] gap-y-2">
      <dt>Subtotal</dt>
      <dd className="text-right">{formatINR(totals.subtotal)}</dd>
      {totals.discount > 0 && (
        <>
          <dt>Discount{promo && ` (${promo.code}, ${promo.percent}% off)`}</dt>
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
  const { promo, applyPromo, removePromo, totals } = useStore();
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);

  if (promo) {
    return (
      <p className="flex items-center justify-between gap-3">
        <span>
          <strong>{promo.code}</strong>{" "}
          {totals.subtotal < promo.minOrder
            ? `starts at ${formatINR(promo.minOrder)}`
            : "applied"}
        </span>
        <button type="button" onClick={removePromo} className="link py-2">
          Remove code
        </button>
      </p>
    );
  }

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const code = String(new FormData(e.currentTarget).get("promo") ?? "");
        setChecking(true);
        setError((await applyPromo(code)) ?? "");
        setChecking(false);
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
          maxLength={40}
          required
          autoCapitalize="characters"
          aria-describedby="promo-error"
          className="field"
        />
        <button type="submit" disabled={checking} className="btn btn-line">
          Apply
        </button>
      </div>
      <p id="promo-error" role="alert" className="text-[#b3261e] mt-1.5">
        {error}
      </p>
    </form>
  );
}
