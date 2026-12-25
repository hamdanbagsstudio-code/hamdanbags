"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import EmptyState from "@/components/EmptyState";
import Field from "@/components/Field";
import { PromoForm, TotalsList } from "@/components/OrderSummary";
import { useStore } from "@/context/StoreContext";
import {
  ORDER_KEY,
  OrderPreview,
  PAYMENTS_LIVE,
  STATES,
} from "@/data/checkout";
import { formatINR } from "@/data/products";

export default function CheckoutView() {
  const { ready, cart, totals, clearCart } = useStore();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    const order: OrderPreview = {
      firstName: value("firstName"),
      email: value("email"),
      address: [
        `${value("firstName")} ${value("lastName")}`,
        value("address1"),
        value("address2"),
        `${value("city")}, ${value("state")} ${value("pin")}`,
      ].filter(Boolean),
      items: cart.map((i) => ({
        name: i.product.name,
        color: i.selectedColor.name,
        quantity: i.quantity,
        amount: i.product.price * i.quantity,
      })),
      totals,
    };
    try {
      sessionStorage.setItem(ORDER_KEY, JSON.stringify(order));
    } catch {
      // The summary page explains what happened if nothing was saved.
    }
    setSubmitting(true);
    // Razorpay checkout opens here once PAYMENTS_LIVE is switched on.
    router.push("/checkout/confirmation");
    clearCart();
  };

  if (!ready || submitting) return <div className="min-h-96" />;

  if (cart.length === 0) {
    return (
      <div className="wrap py-8 sm:py-12">
        <EmptyState
          title="Your bag is empty"
          text="Add a bag first, then come back to check out."
        />
      </div>
    );
  }

  return (
    <div className="wrap py-8 sm:py-12 grid lg:grid-cols-[1.4fr_1fr] gap-10 lg:gap-14 items-start">
      <form id="checkout-form" onSubmit={handleSubmit} className="space-y-10">
        {!PAYMENTS_LIVE && (
          <p className="bg-brand-100 rounded-b-2xl px-5 py-4">
            <strong>Online payment isn&apos;t open yet.</strong> You can try the
            checkout, but no payment is taken and no order is placed.
          </p>
        )}

        <fieldset>
          <legend className="title-md font-display mb-4">Contact</legend>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field
              name="email"
              label="Email"
              type="email"
              autoComplete="email"
              required
            />
            <Field
              name="phone"
              label="Mobile number"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              pattern="[6-9][0-9]{9}"
              maxLength={10}
              title="Enter a 10-digit mobile number"
              hint="10 digits, for delivery updates"
              required
            />
          </div>
        </fieldset>

        <fieldset>
          <legend className="title-md font-display mb-4">
            Delivery address
          </legend>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field
              name="firstName"
              label="First name"
              autoComplete="given-name"
              required
            />
            <Field
              name="lastName"
              label="Last name"
              autoComplete="family-name"
              required
            />
            <Field
              name="address1"
              label="House number and street"
              autoComplete="address-line1"
              className="sm:col-span-2"
              required
            />
            <Field
              name="address2"
              label="Area or landmark"
              autoComplete="address-line2"
              className="sm:col-span-2"
            />
            <Field
              name="city"
              label="City"
              autoComplete="address-level2"
              required
            />
            <Field
              name="pin"
              label="PIN code"
              inputMode="numeric"
              autoComplete="postal-code"
              pattern="[1-9][0-9]{5}"
              maxLength={6}
              title="Enter a 6-digit PIN code"
              required
            />
            <div className="sm:col-span-2">
              <label htmlFor="state" className="block font-medium mb-1.5">
                State
              </label>
              <select
                id="state"
                name="state"
                autoComplete="address-level1"
                defaultValue=""
                required
                className="field"
              >
                <option value="" disabled>
                  Choose a state
                </option>
                {STATES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        </fieldset>

        <section aria-labelledby="payment-title">
          <h2 id="payment-title" className="title-md mb-3">
            Payment
          </h2>
          <p className="text-ink-soft">
            You pay securely through Razorpay by UPI, card, net banking or
            wallet.
          </p>
        </section>
      </form>

      <aside
        aria-label="Order summary"
        className="bg-brand-50 bag-shape p-6 sm:p-8 space-y-6 lg:sticky lg:top-28"
      >
        <h2 className="title-md">Order summary</h2>
        <ul className="space-y-4">
          {cart.map((i) => (
            <li
              key={`${i.product.id}-${i.selectedColor.name}`}
              className="flex gap-3"
            >
              <span className="relative w-16 h-16 shrink-0 overflow-hidden rounded-b-xl bg-brand-100">
                <Image
                  src={i.product.image}
                  alt=""
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block font-medium leading-snug">
                  {i.product.name}
                </span>
                <span className="block text-ink-soft">
                  {i.selectedColor.name}, quantity {i.quantity}
                </span>
              </span>
              <span className="font-semibold">
                {formatINR(i.product.price * i.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <PromoForm />
        <TotalsList totals={totals} />
        <button type="submit" form="checkout-form" className="btn w-full">
          {PAYMENTS_LIVE
            ? `Pay ${formatINR(totals.total)}`
            : "Continue without paying"}
        </button>
      </aside>
    </div>
  );
}
