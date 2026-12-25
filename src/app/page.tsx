"use client";

import React, { useState, useMemo } from "react";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import CategoriesSection from "@/components/CategoriesSection";
import ProductCard from "@/components/ProductCard";
import CraftsmanshipBanner from "@/components/CraftsmanshipBanner";
import Footer from "@/components/Footer";
import { CATEGORIES, PRODUCTS, BagCategory } from "@/data/products";
import { SlidersHorizontal, Star, Sparkles, Flame } from "lucide-react";

type SortOption = "featured" | "price-asc" | "price-desc" | "rating";

const REVIEWS = [
  {
    name: "Aanya Kapoor",
    city: "Mumbai",
    bag: "The Amara Structured Tote",
    quote:
      "The petal blush shade is even softer in person. Fits my laptop, planner, and vanity pouch without losing its crisp shape.",
  },
  {
    name: "Zoya Merchant",
    city: "Bengaluru",
    bag: "The Celeste Quilted Crossbody",
    quote:
      "The lambskin feels cloud-soft and the champagne chain elevates every outfit. Arrived in the prettiest blush keepsake box.",
  },
  {
    name: "Meera Nair",
    city: "New Delhi",
    bag: "The Noelle Evening Clutch",
    quote:
      "Carried it to a reception and received endless compliments on the sculpted gold clasp. Pure understated luxury.",
  },
];

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState<BagCategory>("All");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [searchQuery, setSearchQuery] = useState("");

  const newArrivals = useMemo(
    () =>
      PRODUCTS.filter(
        (p) => p.badge === "New Arrival" || p.badge === "Limited Edition"
      ),
    []
  );

  const bestsellers = useMemo(
    () => PRODUCTS.filter((p) => p.badge === "Bestseller" || p.rating >= 4.9).slice(0, 3),
    []
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((product) => {
      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.subtitle.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === "rating") {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [selectedCategory, sortBy, searchQuery]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <main className="flex-1">
        {/* Full-Screen Homepage Banners Without Text */}
        <HeroSection />

        {/* Categories Section */}
        <CategoriesSection onSelectCategory={setSelectedCategory} />

        {/* New Arrivals Section */}
        <section
          id="new-arrivals"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 pb-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blush-600 inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Just Landed</span>
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-espresso-900">
                New Arrivals
              </h2>
            </div>
            <a
              href="#collection"
              className="text-xs font-semibold uppercase tracking-widest text-espresso-700 hover:text-blush-600 transition-colors"
            >
              View All New Pieces →
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* Bestsellers Section */}
        <section
          id="bestsellers"
          className="bg-blush-100/45 border-y border-blush-200/70 py-16 sm:py-20 mt-10"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blush-600 inline-flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5" />
                  <span>Most Coveted</span>
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-espresso-900">
                  Bestsellers
                </h2>
              </div>
              <a
                href="#collection"
                className="text-xs font-semibold uppercase tracking-widest text-espresso-700 hover:text-blush-600 transition-colors"
              >
                Shop Iconic Favorites →
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {bestsellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>

        {/* Full Collection Section */}
        <section
          id="collection"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blush-600">
                Complete Edit
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-espresso-900">
                The Blush &amp; Ivory Collection
              </h2>
            </div>

            {/* Sort Control */}
            <div className="flex items-center gap-2.5 self-start md:self-auto">
              <SlidersHorizontal className="w-4 h-4 text-blush-600" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort products"
                className="bg-blush-50 border border-blush-200 rounded-full px-4 py-2 text-xs font-medium text-espresso-900 focus:outline-none focus:border-blush-400 cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2.5 mb-10">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-5 py-2 rounded-full text-xs font-medium tracking-wide transition-all cursor-pointer ${
                    active
                      ? "bg-espresso-900 text-ivory-50 shadow-sm"
                      : "bg-blush-50 text-espresso-700 border border-blush-200 hover:bg-blush-100 hover:text-espresso-900"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="text-center py-16 rounded-3xl bg-blush-50/70 border border-blush-200">
              <p className="font-serif text-2xl text-espresso-900 mb-2">
                No bags match your search
              </p>
              <p className="text-sm text-espresso-500 mb-5">
                Try clearing your filter or searching for totes, clutches, or
                blush.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("All");
                  setSearchQuery("");
                }}
                className="px-6 py-2.5 rounded-full bg-espresso-900 text-ivory-50 text-xs font-medium cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>

        <CraftsmanshipBanner />

        {/* Client Love / Testimonials */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blush-600 inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Collector Notes</span>
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-espresso-900">
                Loved by Modern Wardrobes
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {REVIEWS.map((review) => (
              <div
                key={review.name}
                className="rounded-3xl bg-blush-50/80 border border-blush-200/80 p-7 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex text-gold-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="font-serif text-lg text-espresso-900 leading-relaxed">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>
                <div className="pt-4 border-t border-blush-200/60">
                  <p className="text-xs font-semibold text-espresso-900">
                    {review.name} • {review.city}
                  </p>
                  <p className="text-[11px] text-blush-600 mt-0.5">
                    Verified Owner — {review.bag}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
