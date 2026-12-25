"use client";

import React from "react";
import EmptyState from "@/components/EmptyState";
import ProductGrid from "@/components/ProductGrid";
import { useStore } from "@/context/StoreContext";
import { PRODUCTS } from "@/data/products";

export default function WishlistView() {
  const { ready, wishlist } = useStore();
  const saved = PRODUCTS.filter((p) => wishlist.includes(p.id));

  return (
    <div className="wrap py-10 sm:py-14 min-h-96">
      {ready &&
        (saved.length > 0 ? (
          <ProductGrid products={saved} />
        ) : (
          <EmptyState
            title="Nothing saved yet"
            text="Tap the heart on any bag to keep it here."
          />
        ))}
    </div>
  );
}
