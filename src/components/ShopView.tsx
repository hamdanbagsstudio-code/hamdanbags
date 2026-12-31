"use client";

import React, { useState } from "react";
import Link from "next/link";
import ProductGrid from "@/components/ProductGrid";
import { formatINR } from "@/lib/format";
import type { ProductSummary } from "@/lib/types";

/** Splits the bags on show into three price ranges, at round figures. */
function priceBands(products: ProductSummary[]) {
  const prices = products.map((p) => p.price).sort((a, b) => a - b);
  const at = (share: number) =>
    Math.round(prices[Math.floor(prices.length * share)] / 500) * 500;
  const any = { id: "any", label: "Any price", min: 0, max: Infinity };
  if (prices.length < 3) return [any];
  const [low, high] = [at(1 / 3), at(2 / 3)];
  if (low <= prices[0] || high <= low) return [any];
  return [
    any,
    { id: "low", label: `Under ${formatINR(low)}`, min: 0, max: low - 1 },
    {
      id: "mid",
      label: `${formatINR(low)} to ${formatINR(high)}`,
      min: low,
      max: high,
    },
    {
      id: "high",
      label: `Over ${formatINR(high)}`,
      min: high + 1,
      max: Infinity,
    },
  ];
}

const SORTS: Record<string, (a: ProductSummary, b: ProductSummary) => number> =
  {
    featured: () => 0,
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
  };

export default function ShopView({
  products,
  categories,
  activeCategory,
}: {
  products: ProductSummary[];
  categories: { slug: string; name: string }[];
  activeCategory?: string;
}) {
  const [band, setBand] = useState("any");
  const [sort, setSort] = useState("featured");

  const bands = priceBands(products);
  const { min, max } = bands.find((b) => b.id === band) ?? bands[0];
  const visible = products
    .filter((p) => p.price >= min && p.price <= max)
    .sort(SORTS[sort]);

  const chip = (active: boolean) =>
    `inline-flex items-center min-h-11 px-4 rounded-full font-medium whitespace-nowrap transition-colors ${
      active
        ? "bg-brand-300 text-ink shadow-[inset_0_0_0_1.5px_var(--color-brand-500)]"
        : "bg-brand-100 text-ink hover:bg-brand-200"
    }`;

  return (
    <div className="wrap py-8 sm:py-10">
      <nav
        aria-label="Bag categories"
        className="flex gap-2 overflow-x-auto -mx-4 px-4 py-1"
      >
        <Link
          href="/shop"
          aria-current={!activeCategory ? "page" : undefined}
          className={chip(!activeCategory)}
        >
          All bags
        </Link>
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/shop/${c.slug}`}
            aria-current={activeCategory === c.slug ? "page" : undefined}
            className={chip(activeCategory === c.slug)}
          >
            {c.name}
          </Link>
        ))}
      </nav>

      <div className="mt-6 mb-8 flex flex-wrap items-end justify-between gap-4">
        <p role="status" className="text-ink-soft pb-2">
          {visible.length} {visible.length === 1 ? "bag" : "bags"}
        </p>
        <div className="flex gap-3 max-sm:w-full">
          <label className="flex-1 text-sm font-medium">
            Price
            <select
              id="price-filter"
              value={band}
              onChange={(e) => setBand(e.target.value)}
              className="field mt-1"
            >
              {bands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex-1 text-sm font-medium">
            Sort by
            <select
              id="sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="field mt-1"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price, low to high</option>
              <option value="price-desc">Price, high to low</option>
            </select>
          </label>
        </div>
      </div>

      {visible.length > 0 ? (
        <ProductGrid products={visible} />
      ) : (
        <div className="bg-brand-50 bag-shape text-center px-6 py-16">
          <p className="title-md">
            {products.length === 0 && activeCategory
              ? "New bags are on the way"
              : "No bags match"}
          </p>
          <p className="mt-2 mb-6 text-ink-soft">
            {products.length === 0 && activeCategory
              ? "Nothing here just yet. Look through the rest of the collection."
              : "Try a different price range, or look through the whole collection."}
          </p>
          <Link href="/shop" onClick={() => setBand("any")} className="btn">
            See all bags
          </Link>
        </div>
      )}
    </div>
  );
}
