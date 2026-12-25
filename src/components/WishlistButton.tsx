"use client";

import React from "react";
import { Heart } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { BagProduct } from "@/data/products";

export default function WishlistButton({
  product,
  className = "",
}: {
  product: BagProduct;
  className?: string;
}) {
  const { wishlist, toggleWishlist } = useStore();
  const saved = wishlist.includes(product.id);
  return (
    <button
      type="button"
      onClick={() => toggleWishlist(product.id, product.name)}
      aria-pressed={saved}
      aria-label={`Save ${product.name} to wishlist`}
      className={`icon-btn ${className}`}
    >
      <Heart
        className={`w-5 h-5 ${saved ? "fill-brand-600 text-brand-600" : ""}`}
      />
    </button>
  );
}
