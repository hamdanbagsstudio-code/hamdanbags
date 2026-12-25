"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-espresso-900 text-ivory-100 pt-14 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Footer Columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pb-12 border-b border-ivory-100/10 text-sm">
          <div className="col-span-2 md:col-span-1 space-y-3">
            <div className="inline-block bg-ivory-50 rounded-2xl p-4">
              <Image
                src="/images/logo.png"
                alt="Hamdan Bags Studio – Your Bag, Your Story"
                width={800}
                height={574}
                unoptimized
                className="w-40 h-auto"
              />
            </div>
            <p className="text-xs text-blush-200/75 leading-relaxed max-w-xs">
              Modern leather goods crafted in luminous blush pink and warm
              neutral palettes.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-blush-300">
              Shop
            </h4>
            <ul className="space-y-2 text-xs text-blush-100/80">
              <li>
                <a href="#categories" className="hover:text-white">
                  Categories
                </a>
              </li>
              <li>
                <a href="#new-arrivals" className="hover:text-white">
                  New Arrivals
                </a>
              </li>
              <li>
                <a href="#bestsellers" className="hover:text-white">
                  Bestsellers
                </a>
              </li>
              <li>
                <a href="#collection" className="hover:text-white">
                  Full Collection
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-blush-300">
              Client Care
            </h4>
            <ul className="space-y-2 text-xs text-blush-100/80">
              <li>
                <a href="#craftsmanship" className="hover:text-white">
                  Leather Care Guide
                </a>
              </li>
              <li>
                <a href="#craftsmanship" className="hover:text-white">
                  Shipping &amp; Returns
                </a>
              </li>
              <li>
                <a href="#craftsmanship" className="hover:text-white">
                  2-Year Warranty
                </a>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white text-blush-300">
                  Atelier Admin Panel
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-blush-300">
              Atelier
            </h4>
            <p className="text-xs text-blush-100/80 leading-relaxed">
              concierge@hamdanbags.com
              <br />
              Mon – Sat • 10:00 – 19:00 IST
            </p>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-blush-200/60">
          <p>© {new Date().getFullYear()} Hamdan Bags. All rights reserved.</p>
          <p>Crafted with Next.js 15.5, React 19 &amp; Tailwind CSS 4</p>
        </div>
      </div>
    </footer>
  );
}
