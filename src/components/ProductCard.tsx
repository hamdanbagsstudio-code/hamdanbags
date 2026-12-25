"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Heart, Eye, ShoppingBag, Star } from "lucide-react";
import { BagProduct, formatINR } from "@/data/products";
import { useStore } from "@/context/StoreContext";

interface ProductCardProps {
  product: BagProduct;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { wishlist, toggleWishlist, addToCart, setQuickViewProduct } =
    useStore();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const isWishlisted = wishlist.includes(product.id);
  const activeColor = product.colors[selectedColorIdx] ?? product.colors[0];

  return (
    <article className="group flex flex-col bg-white rounded-3xl border border-blush-200/70 overflow-hidden shadow-xs hover:shadow-xl hover:shadow-blush-200/40 transition-all duration-300">
      {/* Image Container */}
      <div className="relative aspect-square bg-ivory-100 overflow-hidden">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Top Badges & Wishlist */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-start justify-between z-10">
          {product.badge ? (
            <span className="px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase bg-ivory-50/95 text-espresso-900 border border-blush-200 shadow-xs">
              {product.badge}
            </span>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={() => toggleWishlist(product.id, product.name)}
            aria-label={`Wishlist ${product.name}`}
            className={`p-2 rounded-full backdrop-blur-md transition-all cursor-pointer ${
              isWishlisted
                ? "bg-blush-500 text-white shadow-sm"
                : "bg-ivory-50/90 text-espresso-700 hover:bg-blush-100 hover:text-blush-600"
            }`}
          >
            <Heart
              className={`w-4 h-4 ${isWishlisted ? "fill-current" : ""}`}
            />
          </button>
        </div>

        {/* Hover Quick Actions */}
        <div className="absolute inset-x-3.5 bottom-3.5 flex items-center gap-2 opacity-100 sm:opacity-0 sm:translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 z-10">
          <button
            type="button"
            onClick={() => addToCart(product, activeColor, 1)}
            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-espresso-900/95 text-ivory-50 text-xs font-medium tracking-wide hover:bg-blush-600 transition-colors cursor-pointer backdrop-blur-sm"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add to Bag</span>
          </button>
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label={`Quick view ${product.name}`}
            className="p-2.5 rounded-full bg-ivory-50/95 text-espresso-900 border border-blush-200 hover:bg-blush-100 transition-colors cursor-pointer backdrop-blur-sm"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Product Details */}
      <div className="p-5 flex flex-col flex-1 justify-between space-y-3">
        <div>
          <div className="flex items-center justify-between text-[11px] uppercase tracking-widest text-blush-600 font-medium mb-1">
            <span>{product.category}</span>
            <span className="inline-flex items-center gap-1 text-espresso-700 normal-case tracking-normal">
              <Star className="w-3 h-3 fill-gold-400 text-gold-400" />
              {product.rating} ({product.reviewCount})
            </span>
          </div>

          <h3
            onClick={() => setQuickViewProduct(product)}
            className="font-serif text-xl font-semibold text-espresso-900 hover:text-blush-600 transition-colors cursor-pointer leading-snug"
          >
            {product.name}
          </h3>
          <p className="text-xs text-espresso-500 mt-0.5">{product.subtitle}</p>
        </div>

        {/* Swatches + Price */}
        <div className="pt-2 border-t border-blush-100 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {product.colors.map((color, idx) => (
              <button
                key={color.name}
                type="button"
                onClick={() => setSelectedColorIdx(idx)}
                title={color.name}
                aria-label={`Select color ${color.name}`}
                className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                  selectedColorIdx === idx
                    ? "ring-2 ring-blush-500 ring-offset-1 scale-110 border-white"
                    : "border-espresso-500/20 hover:scale-105"
                }`}
                style={{ backgroundColor: color.hex }}
              />
            ))}
          </div>

          <div className="text-right">
            <span className="text-base font-semibold text-espresso-900">
              {formatINR(product.price)}
            </span>
            {product.originalPrice && (
              <span className="ml-2 text-xs text-espresso-500 line-through">
                {formatINR(product.originalPrice)}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
