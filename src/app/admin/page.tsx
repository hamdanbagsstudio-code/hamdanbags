"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Package,
  ShoppingBag,
  IndianRupee,
  TrendingUp,
  Plus,
  CheckCircle2,
  Clock,
  UploadCloud,
  X,
} from "lucide-react";
import { PRODUCTS, formatINR, BagProduct } from "@/data/products";

const RECENT_ORDERS = [
  {
    id: "ORD-2026-841",
    customer: "Aanya Kapoor",
    item: "The Amara Structured Tote",
    amount: 12490,
    status: "Paid • Razorpay",
    date: "Today, 14:20",
  },
  {
    id: "ORD-2026-840",
    customer: "Zoya Merchant",
    item: "The Celeste Quilted Crossbody",
    amount: 8990,
    status: "Paid • Razorpay",
    date: "Today, 11:05",
  },
  {
    id: "ORD-2026-839",
    customer: "Meera Nair",
    item: "The Noelle Evening Clutch",
    amount: 6790,
    status: "Dispatched",
    date: "Yesterday",
  },
  {
    id: "ORD-2026-838",
    customer: "Rhea Malhotra",
    item: "The Verona Weekender Duffle",
    amount: 16990,
    status: "Paid • Razorpay",
    date: "Yesterday",
  },
];

export default function AdminPage() {
  const [products, setProducts] = useState<BagProduct[]>(PRODUCTS);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] =
    useState<BagProduct["category"]>("Totes");
  const [newPrice, setNewPrice] = useState("10990");

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const item: BagProduct = {
      id: `hb-00${products.length + 1}`,
      slug: newName.toLowerCase().replace(/\s+/g, "-"),
      name: newName,
      subtitle: "Atelier Limited Release",
      category: newCategory,
      price: Number(newPrice) || 9990,
      badge: "New Arrival",
      rating: 5.0,
      reviewCount: 1,
      image: "/images/tote-blush.jpg",
      description: "Crafted in signature blush leather.",
      dimensions: "30cm W × 22cm H × 12cm D",
      material: "Full-grain calfskin",
      colors: [{ name: "Petal Blush", hex: "#F4C2D2" }],
      inStock: true,
      stockCount: 15,
    };
    setProducts([item, ...products]);
    setNewName("");
    setIsAddOpen(false);
  };

  return (
    <div className="min-h-screen bg-blush-50/60 text-espresso-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-ivory-50/90 backdrop-blur-md border-b border-blush-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-espresso-700 hover:text-blush-600 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Storefront</span>
            </Link>
            <span className="text-blush-300">|</span>
            <h1 className="flex items-center gap-3 font-serif text-xl sm:text-2xl tracking-wide">
              <Image
                src="/images/logo-mark.png"
                alt="Hamdan Bags Studio"
                width={600}
                height={349}
                priority
                unoptimized
                className="h-12 w-auto"
              />
              <span className="sr-only sm:not-sr-only text-blush-600">Atelier Admin</span>
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-espresso-900 text-ivory-50 text-xs font-medium hover:bg-blush-600 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Bag</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              label: "Monthly Revenue",
              value: "₹4,82,450",
              delta: "+18.4% vs last month",
              icon: IndianRupee,
            },
            {
              label: "Orders Fulfilled",
              value: "42",
              delta: "4 pending dispatch",
              icon: ShoppingBag,
            },
            {
              label: "Active Silhouettes",
              value: String(products.length),
              delta: "All SKUs in stock",
              icon: Package,
            },
            {
              label: "Store Conversion",
              value: "3.8%",
              delta: "+0.6% this week",
              icon: TrendingUp,
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="bg-white rounded-3xl p-6 border border-blush-200/80 shadow-xs"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-espresso-500 uppercase tracking-wider">
                    {stat.label}
                  </span>
                  <div className="w-9 h-9 rounded-2xl bg-blush-100 text-blush-600 flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <p className="font-serif text-3xl font-semibold text-espresso-900">
                  {stat.value}
                </p>
                <p className="text-xs text-blush-600 mt-1">{stat.delta}</p>
              </div>
            );
          })}
        </div>

        {/* Inventory & Orders */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Inventory Table */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-blush-200/80 p-6 shadow-xs">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-espresso-900">
                  Product Catalog
                </h2>
                <p className="text-xs text-espresso-500">
                  Cloudinary-ready imagery &amp; live inventory levels
                </p>
              </div>
            </div>

            <div className="divide-y divide-blush-100">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-ivory-100 shrink-0 border border-blush-200/60">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-espresso-900 truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-espresso-500">
                        {product.category} • {product.stockCount} in stock
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-espresso-900">
                      {formatINR(product.price)}
                    </p>
                    <span className="inline-block text-[10px] font-medium px-2 py-0.5 rounded-full bg-blush-100 text-blush-600">
                      Active
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-blush-200/80 p-6 shadow-xs">
            <div className="mb-5">
              <h2 className="font-serif text-2xl font-semibold text-espresso-900">
                Recent Orders
              </h2>
              <p className="text-xs text-espresso-500">
                Razorpay webhook verified &amp; Brevo receipt dispatched
              </p>
            </div>

            <div className="space-y-3.5">
              {RECENT_ORDERS.map((order) => (
                <div
                  key={order.id}
                  className="p-4 rounded-2xl bg-blush-50/70 border border-blush-200/60 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-espresso-900">
                        {order.id}
                      </span>
                      <span className="text-[11px] text-espresso-500">
                        • {order.date}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-espresso-900 truncate mt-0.5">
                      {order.customer}
                    </p>
                    <p className="text-xs text-espresso-500 truncate">
                      {order.item}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-espresso-900">
                      {formatINR(order.amount)}
                    </p>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-blush-600 mt-0.5">
                      {order.status.includes("Paid") ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Add Bag Modal */}
      {isAddOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-espresso-900/45 backdrop-blur-xs"
          onClick={() => setIsAddOpen(false)}
        >
          <div
            className="w-full max-w-md bg-ivory-50 rounded-3xl p-6 sm:p-8 border border-blush-200 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl font-semibold text-espresso-900">
                New Bag Silhouette
              </h3>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="p-2 rounded-full hover:bg-blush-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddProduct} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-espresso-700 mb-1">
                  Bag Name
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. The Dahlia Mini Tote"
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-blush-200 text-sm focus:outline-none focus:border-blush-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-espresso-700 mb-1">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as BagProduct["category"])
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-blush-200 text-sm focus:outline-none"
                  >
                    <option value="Totes">Totes</option>
                    <option value="Crossbody">Crossbody</option>
                    <option value="Clutches">Clutches</option>
                    <option value="Backpacks">Backpacks</option>
                    <option value="Weekenders">Weekenders</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-espresso-700 mb-1">
                    Price (INR)
                  </label>
                  <input
                    type="number"
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-blush-200 text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-2xl border-2 border-dashed border-blush-300 bg-blush-50/70 p-4 text-center space-y-1">
                <UploadCloud className="w-6 h-6 text-blush-500 mx-auto" />
                <p className="text-xs font-medium text-espresso-900">
                  Signed Cloudinary Upload Zone
                </p>
                <p className="text-[11px] text-espresso-500">
                  Uses default studio blush preview in UI demo mode
                </p>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-espresso-900 text-ivory-50 text-sm font-medium hover:bg-blush-600 transition-colors cursor-pointer"
              >
                Publish to Storefront
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
