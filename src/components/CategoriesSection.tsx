"use client";

import React from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { BagCategory, PRODUCTS } from "@/data/products";

interface CategoriesSectionProps {
  onSelectCategory: (category: BagCategory) => void;
}

const CATEGORY_CARDS: {
  name: Exclude<BagCategory, "All">;
  subtitle: string;
  image: string;
}[] = [
  {
    name: "Totes",
    subtitle: "Structured Work & Day",
    image: "/images/tote-blush.jpg",
  },
  {
    name: "Crossbody",
    subtitle: "Quilted & Top-Handle",
    image: "/images/crossbody-rose.jpg",
  },
  {
    name: "Clutches",
    subtitle: "Evening & Soirée",
    image: "/images/clutch-pearl.jpg",
  },
  {
    name: "Backpacks",
    subtitle: "Effortless Everyday",
    image: "/images/backpack-mauve.jpg",
  },
  {
    name: "Weekenders",
    subtitle: "Cabin & Getaway",
    image: "/images/weekender-cream.jpg",
  },
];

export default function CategoriesSection({
  onSelectCategory,
}: CategoriesSectionProps) {
  const handleCategoryClick = (category: Exclude<BagCategory, "All">) => {
    onSelectCategory(category);
    const el = document.getElementById("collection");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="categories"
      className="bg-blush-50/70 border-b border-blush-200/70 py-16 sm:py-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blush-600">
              Shop by Silhouette
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-espresso-900">
              Explore Categories
            </h2>
          </div>
          <button
            type="button"
            onClick={() => handleCategoryClick("Totes")}
            className="text-xs font-semibold uppercase tracking-widest text-espresso-700 hover:text-blush-600 transition-colors self-start sm:self-auto cursor-pointer"
          >
            Browse All Silhouettes →
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
          {CATEGORY_CARDS.map((cat) => {
            const count = PRODUCTS.filter(
              (p) => p.category === cat.name
            ).length;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => handleCategoryClick(cat.name)}
                className="group text-left bg-white rounded-3xl p-3 border border-blush-200/80 shadow-xs hover:shadow-xl hover:shadow-blush-200/40 transition-all duration-300 cursor-pointer"
              >
                <div className="relative aspect-square rounded-2xl overflow-hidden bg-ivory-100 mb-3.5">
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-ivory-50/90 text-espresso-900 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-xs">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
                <div className="px-1.5 pb-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-lg font-semibold text-espresso-900 group-hover:text-blush-600 transition-colors">
                      {cat.name}
                    </h3>
                    <span className="text-[11px] font-medium text-blush-600 bg-blush-100 px-2 py-0.5 rounded-full">
                      {count}
                    </span>
                  </div>
                  <p className="text-xs text-espresso-500 mt-0.5">
                    {cat.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
