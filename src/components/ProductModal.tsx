"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { X, ShoppingBag, Heart, Ruler, Layers, Check } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/data/products";

export default function ProductModal() {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    wishlist,
    toggleWishlist,
  } = useStore();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);

  useEffect(() => {
    setSelectedColorIdx(0);
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const activeColor =
    quickViewProduct.colors[selectedColorIdx] ?? quickViewProduct.colors[0];
  const isWishlisted = wishlist.includes(quickViewProduct.id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-espresso-900/50 backdrop-blur-sm"
      onClick={() => setQuickViewProduct(null)}
    >
      <div
        className="relative w-full max-w-3xl bg-ivory-50 rounded-3xl overflow-hidden shadow-2xl border border-blush-200 grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close quick view"
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/90 text-espresso-900 hover:bg-blush-100 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Image */}
        <div className="relative aspect-square bg-ivory-100">
          <Image
            src={quickViewProduct.image}
            alt={quickViewProduct.name}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
          {quickViewProduct.badge && (
            <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-ivory-50/95 text-espresso-900 border border-blush-200">
              {quickViewProduct.badge}
            </span>
          )}
        </div>

        {/* Right Details */}
        <div className="p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-blush-600">
              {quickViewProduct.category}
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-espresso-900 leading-tight">
              {quickViewProduct.name}
            </h2>
            <div className="flex items-baseline gap-3">
              <span className="text-xl font-semibold text-espresso-900">
                {formatINR(quickViewProduct.price)}
              </span>
              {quickViewProduct.originalPrice && (
                <span className="text-sm text-espresso-500 line-through">
                  {formatINR(quickViewProduct.originalPrice)}
                </span>
              )}
            </div>

            <p className="text-sm text-espresso-700 leading-relaxed pt-1">
              {quickViewProduct.description}
            </p>

            {/* Color Selector */}
            <div className="pt-2">
              <p className="text-xs font-medium text-espresso-700 mb-2">
                Shade:{" "}
                <span className="text-espresso-900 font-semibold">
                  {activeColor.name}
                </span>
              </p>
              <div className="flex items-center gap-2.5">
                {quickViewProduct.colors.map((color, idx) => (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setSelectedColorIdx(idx)}
                    className={`w-7 h-7 rounded-full border flex items-center justify-center transition-transform cursor-pointer ${
                      selectedColorIdx === idx
                        ? "ring-2 ring-blush-500 ring-offset-2 scale-110 border-white"
                        : "border-espresso-500/20"
                    }`}
                    style={{ backgroundColor: color.hex }}
                    aria-label={color.name}
                  >
                    {selectedColorIdx === idx && (
                      <Check className="w-3.5 h-3.5 text-espresso-900/70" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Specs */}
            <div className="pt-3 space-y-2 border-t border-blush-200/70 text-xs text-espresso-700">
              <div className="flex items-center gap-2">
                <Ruler className="w-4 h-4 text-blush-500 shrink-0" />
                <span>{quickViewProduct.dimensions}</span>
              </div>
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-blush-500 shrink-0" />
                <span>{quickViewProduct.material}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                addToCart(quickViewProduct, activeColor, 1);
                setQuickViewProduct(null);
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-espresso-900 text-ivory-50 text-sm font-medium hover:bg-blush-600 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Add to Bag</span>
            </button>
            <button
              type="button"
              onClick={() =>
                toggleWishlist(quickViewProduct.id, quickViewProduct.name)
              }
              aria-label="Toggle wishlist"
              className={`p-3.5 rounded-full border transition-colors cursor-pointer ${
                isWishlisted
                  ? "bg-blush-100 border-blush-300 text-blush-600"
                  : "bg-white border-blush-200 text-espresso-700 hover:bg-blush-50"
              }`}
            >
              <Heart
                className={`w-4 h-4 ${isWishlisted ? "fill-current" : ""}`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
