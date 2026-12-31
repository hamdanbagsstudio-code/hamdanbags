"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { placeOrder } from "@/app/(store)/actions";
import EmptyState from "@/components/EmptyState";
import Field from "@/components/Field";
import { PromoForm, TotalsList } from "@/components/OrderSummary";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";
import { ORDER_KEY, OrderReceipt } from "@/lib/receipt";
import { STATES } from "@/lib/states";

export default function CheckoutView() {
  const { ready, cart, totals, promo, clearCart, refreshCart } = useStore();
  const router = useRouter();
  const [status, setStatus] = useState<"editing" | "saving" | "done">(
    "editing",
  );
  const [error, setError] = useState("");
  // The same id for every try, so a repeated click cannot order twice.
  const requestId = useRef("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    const details = {
      email: value("email"),
      phone: value("phone"),
      firstName: value("firstName"),
      lastName: value("lastName"),
      address1: value("address1"),
      address2: value("address2"),
      city: value("city"),
      pin: value("pin"),
      state: value("state"),
    };
    requestId.current ||= crypto.randomUUID();
    setStatus("saving");
    setError("");

    const result = await placeOrder({
      ...details,
      requestId: requestId.current,
      items: cart.map((i) => ({
        id: i.product.id,
        color: i.selectedColor.name,
        qty: i.quantity,
      })),
      promo: totals.discount > 0 && promo ? promo.code : null,
      expectedTotal: totals.total,
    }).catch(() => ({
      error: "We couldn't reach the shop. Check your connection and try again.",
      stale: false,
    }));

    if ("error" in result) {
      if (result.stale) await refreshCart();
      setError(result.error);
      setStatus("editing");
      return;
    }

    const { number, ...paid } = result.order;
    const receipt: OrderReceipt = {
      number,
      firstName: details.firstName,
      address: [
        `${details.firstName} ${details.lastName}`,
        details.address1,
        details.address2,
        `${details.city}, ${details.state} ${details.pin}`,
      ].filter(Boolean),
      items: cart.map((i) => ({
        name: i.product.name,
        color: i.selectedColor.name,
        quantity: i.quantity,
        amount: i.product.price * i.quantity,
      })),
      totals: paid,
      promo: promo && { code: promo.code, percent: promo.percent },
    };
    try {
      sessionStorage.setItem(ORDER_KEY, JSON.stringify(receipt));
    } catch {
      // The summary page explains what happened if nothing was saved.
    }
    setStatus("done");
    // Razorpay opens here once it is connected.
    router.push("/checkout/confirmation");
    clearCart();
  };

  if (!ready || status === "done") return <div className="min-h-96" />;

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
        <p className="bg-brand-100 rounded-b-2xl px-5 py-4">
          <strong>Online payment isn&apos;t open yet.</strong> You can try the
          checkout. Your order is saved as unpaid, and nothing is charged or
          sent.
        </p>

        <fieldset>
          <legend className="title-md font-display mb-4">Contact</legend>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field
              name="email"
              maxLength={200}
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
              maxLength={60}
              label="First name"
              autoComplete="given-name"
              required
            />
            <Field
              name="lastName"
              maxLength={60}
              label="Last name"
              autoComplete="family-name"
              required
            />
            <Field
              name="address1"
              maxLength={200}
              label="House number and street"
              autoComplete="address-line1"
              className="sm:col-span-2"
              required
            />
            <Field
              name="address2"
              maxLength={200}
              label="Area or landmark"
              autoComplete="address-line2"
              className="sm:col-span-2"
            />
            <Field
              name="city"
              maxLength={80}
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
                  src={i.product.images[0]}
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
        <TotalsList totals={totals} promo={promo} />
        <div>
          <p role="alert" className="text-[#b3261e] mb-3 empty:hidden">
            {error}
          </p>
          <button
            type="submit"
            form="checkout-form"
            disabled={status === "saving"}
            className="btn w-full"
          >
            {status === "saving"
              ? "Saving your order..."
              : "Continue without paying"}
          </button>
        </div>
      </aside>
    </div>
  );
}
