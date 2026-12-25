"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  Sparkles,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/data/products";

const FREE_SHIPPING_THRESHOLD = 5000;

export default function CartDrawer() {
  const {
    cart,
    isCartOpen,
    closeCart,
    subtotal,
    updateQuantity,
    removeFromCart,
    clearCart,
    showToast,
  } = useStore();

  const [promoCode, setPromoCode] = useState("");
  const [discountApplied, setDiscountApplied] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  if (!isCartOpen) return null;

  const discount = discountApplied ? Math.round(subtotal * 0.1) : 0;
  const total = Math.max(0, subtotal - discount);
  const shippingProgress = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - subtotal
  );

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoCode.trim().toUpperCase() === "BLUSH10") {
      setDiscountApplied(true);
      showToast("Promo BLUSH10 applied — 10% off!");
    } else {
      showToast("Try code BLUSH10 for 10% off");
    }
  };

  const handleCheckout = () => {
    setCheckoutSuccess(true);
    setTimeout(() => {
      clearCart();
      setDiscountApplied(false);
      setPromoCode("");
    }, 400);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-espresso-900/45 backdrop-blur-xs"
      onClick={closeCart}
    >
      <aside
        className="w-full max-w-md bg-ivory-50 h-full shadow-2xl border-l border-blush-200 flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-blush-200/70 bg-blush-50/70">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 text-blush-600" />
              <h2 className="font-serif text-2xl font-semibold text-espresso-900">
                Your Bag
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setCheckoutSuccess(false);
                closeCart();
              }}
              aria-label="Close bag"
              className="p-2 rounded-full hover:bg-blush-200/60 text-espresso-700 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress */}
          {!checkoutSuccess && (
            <div className="mt-4 space-y-1.5">
              <p className="text-xs text-espresso-700">
                {remainingForFreeShipping === 0 ? (
                  <span className="font-medium text-blush-600 inline-flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    You&apos;ve unlocked complimentary express shipping!
                  </span>
                ) : (
                  <>
                    Add{" "}
                    <strong className="text-espresso-900">
                      {formatINR(remainingForFreeShipping)}
                    </strong>{" "}
                    more for complimentary express shipping
                  </>
                )}
              </p>
              <div className="w-full h-1.5 rounded-full bg-blush-200 overflow-hidden">
                <div
                  className="h-full bg-blush-500 transition-all duration-500 rounded-full"
                  style={{ width: `${shippingProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {checkoutSuccess ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
              <div className="w-16 h-16 rounded-full bg-blush-100 flex items-center justify-center text-blush-600">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h3 className="font-serif text-2xl font-semibold text-espresso-900">
                Order Confirmed
              </h3>
              <p className="text-sm text-espresso-700 max-w-xs leading-relaxed">
                Thank you for shopping with Hamdan. In production, this triggers
                your Razorpay checkout &amp; Brevo confirmation email.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCheckoutSuccess(false);
                  closeCart();
                }}
                className="mt-2 px-6 py-2.5 rounded-full bg-espresso-900 text-ivory-50 text-xs font-medium tracking-wide hover:bg-blush-600 transition-colors cursor-pointer"
              >
                Continue Exploring
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-16">
              <div className="w-16 h-16 rounded-full bg-blush-100 flex items-center justify-center text-blush-500">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <h3 className="font-serif text-xl font-medium text-espresso-900">
                Your bag is currently empty
              </h3>
              <p className="text-xs text-espresso-500 max-w-xs">
                Explore our Petal Blush totes, quilted crossbodies, and evening
                clutches.
              </p>
              <button
                type="button"
                onClick={closeCart}
                className="mt-2 px-6 py-2.5 rounded-full bg-blush-500 text-white text-xs font-medium tracking-wide hover:bg-blush-600 transition-colors cursor-pointer"
              >
                Discover Bags
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.product.id}-${item.selectedColor.name}`}
                className="flex gap-4 p-3.5 rounded-2xl bg-white border border-blush-200/70 shadow-2xs"
              >
                <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-ivory-100 shrink-0">
                  <Image
                    src={item.product.image}
                    alt={item.product.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-serif text-base font-semibold text-espresso-900 truncate">
                        {item.product.name}
                      </h4>
                      <p className="text-xs text-espresso-500 flex items-center gap-1.5 mt-0.5">
                        <span
                          className="inline-block w-2.5 h-2.5 rounded-full border border-espresso-500/20"
                          style={{ backgroundColor: item.selectedColor.hex }}
                        />
                        {item.selectedColor.name}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        removeFromCart(item.product.id, item.selectedColor.name)
                      }
                      aria-label="Remove item"
                      className="text-espresso-500 hover:text-blush-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="inline-flex items-center gap-2 bg-blush-50 border border-blush-200 rounded-full px-2 py-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            item.product.id,
                            item.selectedColor.name,
                            -1
                          )
                        }
                        aria-label="Decrease quantity"
                        className="p-1 text-espresso-700 hover:text-espresso-900 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-semibold text-espresso-900 min-w-[16px] text-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            item.product.id,
                            item.selectedColor.name,
                            1
                          )
                        }
                        aria-label="Increase quantity"
                        className="p-1 text-espresso-700 hover:text-espresso-900 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="text-sm font-semibold text-espresso-900">
                      {formatINR(item.product.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && !checkoutSuccess && (
          <div className="p-6 border-t border-blush-200/70 bg-white space-y-4">
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <input
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="Promo code (try BLUSH10)"
                className="flex-1 px-3.5 py-2 rounded-full bg-blush-50 border border-blush-200 text-xs text-espresso-900 placeholder:text-espresso-500/70 focus:outline-none focus:border-blush-400"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-full bg-blush-100 text-espresso-900 text-xs font-semibold hover:bg-blush-200 transition-colors cursor-pointer"
              >
                Apply
              </button>
            </form>

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-espresso-700">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              {discountApplied && (
                <div className="flex justify-between text-blush-600 font-medium">
                  <span>BLUSH10 (10% Off)</span>
                  <span>-{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-espresso-700">
                <span>Shipping</span>
                <span>
                  {remainingForFreeShipping === 0 ? "Complimentary" : "₹250"}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-espresso-900 pt-2 border-t border-blush-100">
                <span>Estimated Total</span>
                <span>
                  {formatINR(
                    total + (remainingForFreeShipping === 0 ? 0 : 250)
                  )}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full py-3.5 rounded-full bg-espresso-900 text-ivory-50 text-sm font-medium tracking-wide hover:bg-blush-600 transition-colors flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>Proceed to Checkout</span>
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
