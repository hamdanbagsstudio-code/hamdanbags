"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";
import CartLines from "@/components/CartLines";

export default function CartDrawer() {
  const { cart, isCartOpen, closeCart, totals, totalItems, shipping } =
    useStore();
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (isCartOpen && !dialog.open) dialog.showModal();
    if (!isCartOpen && dialog.open) dialog.close();
  }, [isCartOpen]);

  useEffect(() => closeCart(), [pathname, closeCart]);

  const shippingNote =
    totals.shipping === 0
      ? "Your order ships free."
      : shipping.freeShippingFrom === null
        ? `Shipping is ${formatINR(totals.shipping)}.`
        : `Add ${formatINR(shipping.freeShippingFrom - totals.subtotal)} more for free shipping.`;

  return (
    <dialog
      ref={ref}
      onClose={closeCart}
      onClick={(e) => e.target === e.currentTarget && closeCart()}
      aria-labelledby="bag-title"
      className="drawer inset-y-0 right-0 left-auto w-[min(28rem,100vw)]"
    >
      <div className="h-full flex flex-col">
        <div className="px-5 sm:px-6 py-4 flex items-center justify-between border-b border-brand-100">
          <h2 id="bag-title" className="title-md">
            Your bag{totalItems > 0 && ` (${totalItems})`}
          </h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close your bag"
            className="icon-btn -mr-2.5"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="flex-1 grid place-content-center justify-items-center text-center gap-2 px-6">
            <p className="title-md">Your bag is empty</p>
            <p className="text-ink-soft mb-4">
              Bags you add will wait for you here.
            </p>
            <Link href="/shop" onClick={closeCart} className="btn">
              Shop all bags
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 sm:px-6">
              <CartLines onNavigate={closeCart} />
            </div>
            <div className="px-5 sm:px-6 py-5 border-t border-brand-100 bg-brand-50">
              <p className="flex justify-between text-lg font-semibold">
                <span>Subtotal</span>
                <span>{formatINR(totals.subtotal)}</span>
              </p>
              <p className="text-ink-soft mb-4">{shippingNote}</p>
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/cart"
                  onClick={closeCart}
                  className="btn btn-line px-4!"
                >
                  View bag
                </Link>
                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="btn px-4!"
                >
                  Checkout
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
