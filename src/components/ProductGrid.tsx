import React from "react";
import ProductCard from "@/components/ProductCard";
import { BagProduct } from "@/data/products";

export default function ProductGrid({ products }: { products: BagProduct[] }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 sm:gap-x-6 gap-y-10 sm:gap-y-14">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
