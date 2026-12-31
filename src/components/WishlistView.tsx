"use client";

import React from "react";
import EmptyState from "@/components/EmptyState";
import ProductGrid from "@/components/ProductGrid";
import { useStore } from "@/context/StoreContext";

export default function WishlistView() {
  const { ready, savedBags } = useStore();

  return (
    <div className="wrap py-10 sm:py-14 min-h-96">
      {ready &&
        (savedBags.length > 0 ? (
          <ProductGrid products={savedBags} />
        ) : (
          <EmptyState
            title="Nothing saved yet"
            text="Tap the heart on any bag to keep it here."
          />
        ))}
    </div>
  );
}
