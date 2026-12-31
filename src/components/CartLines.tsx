"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus } from "lucide-react";
import { maxQuantity, useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";

export function QuantityStepper({
  quantity,
  max,
  onChange,
  min = 1,
  label,
}: {
  quantity: number;
  max: number;
  onChange: (delta: number) => void;
  min?: number;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex items-center rounded-full border border-brand-200"
    >
      <button
        type="button"
        onClick={() => onChange(-1)}
        disabled={quantity <= min}
        aria-label="Decrease quantity"
        className="icon-btn disabled:opacity-35"
      >
        <Minus className="w-4 h-4" />
      </button>
      <span aria-live="polite" className="min-w-6 text-center font-semibold">
        {quantity}
      </span>
      <button
        type="button"
        onClick={() => onChange(1)}
        disabled={quantity >= max}
        aria-label="Increase quantity"
        className="icon-btn disabled:opacity-35"
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
}

export default function CartLines({ onNavigate }: { onNavigate?: () => void }) {
  const { cart, updateQuantity, removeFromCart } = useStore();
  return (
    <ul className="divide-y divide-brand-100">
      {cart.map(({ product, selectedColor, quantity }) => (
        <li
          key={`${product.id}-${selectedColor.name}`}
          className="py-5 flex gap-4"
        >
          <div className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0 overflow-hidden rounded-b-2xl bg-brand-100">
            <Image
              src={product.images[0]}
              alt=""
              fill
              sizes="112px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex justify-between gap-3">
              <Link
                href={`/product/${product.slug}`}
                onClick={onNavigate}
                className="font-display text-lg font-medium leading-snug hover:text-brand-700"
              >
                {product.name}
              </Link>
              <span className="font-semibold">
                {formatINR(product.price * quantity)}
              </span>
            </div>
            <p className="text-ink-soft mt-0.5">{selectedColor.name}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
              <QuantityStepper
                label={`Quantity of ${product.name}`}
                quantity={quantity}
                max={maxQuantity(selectedColor)}
                onChange={(d) =>
                  updateQuantity(product.id, selectedColor.name, d)
                }
              />
              <button
                type="button"
                onClick={() => removeFromCart(product.id, selectedColor.name)}
                aria-label={`Remove ${product.name}, ${selectedColor.name}`}
                className="link py-2"
              >
                Remove
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
