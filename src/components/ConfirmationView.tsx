"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import EmptyState from "@/components/EmptyState";
import { TotalsList } from "@/components/OrderSummary";
import { formatINR } from "@/lib/format";
import { ORDER_KEY, OrderReceipt } from "@/lib/receipt";

export default function ConfirmationView() {
  const [order, setOrder] = useState<OrderReceipt | null | undefined>();

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(ORDER_KEY);
      const saved = raw ? (JSON.parse(raw) as OrderReceipt) : null;
      setOrder(saved?.number ? saved : null);
    } catch {
      setOrder(null);
    }
  }, []);

  if (order === undefined) return <div className="min-h-96" />;

  if (order === null) {
    return (
      <div className="wrap py-10 sm:py-14">
        <EmptyState
          title="There's no order to show"
          text="Order details appear here after you check out."
        />
      </div>
    );
  }

  return (
    <>
      <div className="bg-brand-200">
        <div className="wrap py-12 sm:py-16">
          <h1 className="title-lg">Thank you, {order.firstName}</h1>
          <p className="mt-3 text-lg max-w-2xl">
            Your order number is <strong>{order.number}</strong>. Online payment
            isn&apos;t open yet, so it is saved as unpaid. Nothing was charged,
            and nothing will be sent.
          </p>
        </div>
      </div>
      <div className="wrap py-10 sm:py-14 grid lg:grid-cols-[1.4fr_1fr] gap-10 lg:gap-14 items-start">
        <div className="space-y-10">
          <section>
            <h2 className="title-md mb-2">Bags</h2>
            <ul className="divide-y divide-brand-100">
              {order.items.map((i) => (
                <li
                  key={`${i.name}-${i.color}`}
                  className="py-4 flex justify-between gap-4"
                >
                  <span>
                    <span className="block font-medium">{i.name}</span>
                    <span className="text-ink-soft">
                      {i.color}, quantity {i.quantity}
                    </span>
                  </span>
                  <span className="font-semibold">{formatINR(i.amount)}</span>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="title-md mb-2">Delivery address</h2>
            <address className="not-italic text-ink-soft">
              {order.address.map((line, i) => (
                <span key={i} className="block">
                  {line}
                </span>
              ))}
            </address>
          </section>
        </div>
        <aside
          aria-label="Order total"
          className="bg-brand-50 bag-shape p-6 sm:p-8 space-y-6"
        >
          <TotalsList totals={order.totals} promo={order.promo} />
          <Link href="/shop" className="btn w-full">
            Back to the shop
          </Link>
        </aside>
      </div>
    </>
  );
}
