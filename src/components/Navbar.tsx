"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Search,
  ShoppingBag,
  Heart,
  Menu,
  X,
  Sparkles,
  LayoutDashboard,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";

interface NavbarProps {
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
}

export default function Navbar({
  searchQuery = "",
  onSearchChange,
}: NavbarProps) {
  const { totalItems, wishlist, openCart } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Announcement Bar */}
      <div className="bg-espresso-900 text-blush-100 text-xs tracking-widest uppercase py-2 px-4 text-center flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-blush-300" />
        <span>
          Complimentary Gift Packaging & Express Shipping on Orders Over ₹5,000
          — Code <strong className="text-blush-300">BLUSH10</strong> for 10% Off
        </span>
      </div>

      {/* Main Navigation */}
      <nav className="bg-ivory-50/90 backdrop-blur-md border-b border-blush-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-full text-espresso-900 hover:bg-blush-100 transition-colors"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>

          {/* Left Nav Links */}
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-espresso-700">
            <a
              href="#categories"
              className="hover:text-blush-600 transition-colors"
            >
              Categories
            </a>
            <a
              href="#new-arrivals"
              className="hover:text-blush-600 transition-colors"
            >
              New Arrivals
            </a>
            <a
              href="#bestsellers"
              className="hover:text-blush-600 transition-colors"
            >
              Bestsellers
            </a>
            <a
              href="#collection"
              className="hover:text-blush-600 transition-colors"
            >
              Collection
            </a>
          </div>

          {/* Center Brand Wordmark */}
          <Link href="/" className="flex flex-col items-center group">
            <span className="font-serif text-2xl sm:text-3xl tracking-[0.22em] font-semibold text-espresso-900 group-hover:text-blush-600 transition-colors">
              HAMDAN
            </span>
            <span className="text-[10px] tracking-[0.35em] uppercase text-blush-500 -mt-1">
              Maison de Sacs
            </span>
          </Link>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {onSearchChange && (
              <div className="relative flex items-center">
                {searchOpen ? (
                  <div className="flex items-center bg-blush-50 border border-blush-200 rounded-full px-3 py-1.5 transition-all">
                    <Search className="w-4 h-4 text-blush-500 mr-2 shrink-0" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => onSearchChange(e.target.value)}
                      placeholder="Search bags..."
                      autoFocus
                      className="bg-transparent text-sm text-espresso-900 placeholder:text-espresso-500/60 focus:outline-none w-28 sm:w-44"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        onSearchChange("");
                        setSearchOpen(false);
                      }}
                      className="text-espresso-500 hover:text-espresso-900 ml-1"
                      aria-label="Close Search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSearchOpen(true)}
                    className="p-2 rounded-full text-espresso-700 hover:bg-blush-100 hover:text-espresso-900 transition-colors"
                    aria-label="Open Search"
                  >
                    <Search className="w-5 h-5" />
                  </button>
                )}
              </div>
            )}

            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-blush-100 text-espresso-900 hover:bg-blush-200 transition-colors"
              title="Open Admin Studio"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-blush-600" />
              <span>Admin</span>
            </Link>

            <a
              href="#collection"
              className="relative p-2 rounded-full text-espresso-700 hover:bg-blush-100 hover:text-espresso-900 transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-blush-400 text-white text-[10px] font-semibold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </a>

            <button
              type="button"
              onClick={openCart}
              className="relative flex items-center gap-2 px-3.5 py-2 rounded-full bg-espresso-900 text-ivory-50 hover:bg-blush-600 transition-colors cursor-pointer"
              aria-label="Open Shopping Bag"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="text-xs font-medium tracking-wide hidden sm:inline">
                Bag
              </span>
              <span className="text-xs font-semibold bg-blush-300 text-espresso-900 rounded-full px-1.5 py-0.5 min-w-[20px] text-center">
                {totalItems}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-blush-50 border-t border-blush-200 px-6 py-4 space-y-3">
            <a
              href="#collection"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-medium text-espresso-900 py-1.5"
            >
              Shop Collection
            </a>
            <a
              href="#bestsellers"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-medium text-espresso-900 py-1.5"
            >
              Bestsellers
            </a>
            <a
              href="#craftsmanship"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-medium text-espresso-900 py-1.5"
            >
              Our Atelier
            </a>
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center gap-2 text-sm font-medium text-blush-600 py-1.5"
            >
              <LayoutDashboard className="w-4 h-4" />
              Admin Panel Preview
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}
