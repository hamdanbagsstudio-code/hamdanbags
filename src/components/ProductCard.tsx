"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import type { ProductSummary } from "@/lib/types";
import { useStore } from "@/context/StoreContext";
import Price from "@/components/Price";
import WishlistButton from "@/components/WishlistButton";

export default function ProductCard({ product }: { product: ProductSummary }) {
  const { addToCart } = useStore();

  return (
    <article className="group relative flex flex-col max-md:last:odd:col-span-2">
      <div className="relative aspect-square bag-shape bg-brand-100">
        <Image
          src={product.images[0]}
          alt=""
          fill
          sizes="(max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        {product.badge && (
          <span className="absolute top-0 left-0 bg-white rounded-br-xl pl-0.5 pr-3 pb-1.5 text-sm font-semibold text-brand-700">
            {product.badge}
          </span>
        )}
      </div>

      <div className="pt-4 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-lg sm:text-xl font-medium leading-snug">
            {/* The link covers the whole card; the buttons sit above it. */}
            <Link
              href={`/product/${product.slug}`}
              className="after:absolute after:inset-0 group-hover:text-brand-700"
            >
              {product.name}
            </Link>
          </h3>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            <Price product={product} />
          </p>
          <p
            className="mt-2.5 flex gap-1.5"
            role="img"
            aria-label={`Colours: ${product.colors
              .map((c) => c.name)
              .join(", ")}`}
          >
            {product.colors.map((c) => (
              <span
                key={c.name}
                title={c.name}
                className="w-4 h-4 rounded-full border border-ink/25"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </p>
        </div>
        <div className="relative z-10 flex max-sm:flex-col -mt-1.5 -mr-2">
          <WishlistButton product={product} />
          <button
            type="button"
            onClick={() => addToCart(product)}
            disabled={!product.inStock}
            aria-label={`Add ${product.name} to your bag`}
            className="icon-btn"
          >
            <ShoppingBag className="w-5 h-5" />
          </button>
        </div>
      </div>
    </article>
  );
}
