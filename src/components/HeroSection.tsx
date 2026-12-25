"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

const BANNERS = [
  {
    src: "/images/banner-1.jpg",
    alt: "Hamdan Blush and Ivory Handbags Campaign",
  },
  {
    src: "/images/banner-2.jpg",
    alt: "Hamdan Quilted Crossbody and Silk Clutch Campaign",
  },
  {
    src: "/images/hero-bag.jpg",
    alt: "Hamdan Top-Handle Satchel Campaign",
  },
];

export default function HeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % BANNERS.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + BANNERS.length) % BANNERS.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % BANNERS.length);
  };

  return (
    <section
      aria-label="Homepage Editorial Banners"
      className="relative w-full h-[78vh] sm:h-[88vh] min-h-[480px] max-h-[920px] overflow-hidden bg-blush-100"
    >
      {BANNERS.map((banner, idx) => (
        <div
          key={banner.src}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            idx === activeIndex ? "opacity-100 z-10" : "opacity-0 z-0"
          }`}
        >
          <Image
            src={banner.src}
            alt={banner.alt}
            fill
            priority={idx === 0}
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>
      ))}

      {/* Subtle Prev / Next Controls */}
      <button
        type="button"
        onClick={goPrev}
        aria-label="Previous banner"
        className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-ivory-50/75 hover:bg-ivory-50 text-espresso-900 backdrop-blur-sm shadow-sm transition-all cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={goNext}
        aria-label="Next banner"
        className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-ivory-50/75 hover:bg-ivory-50 text-espresso-900 backdrop-blur-sm shadow-sm transition-all cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Minimal Dots Indicator */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-ivory-50/70 backdrop-blur-sm">
        {BANNERS.map((banner, idx) => (
          <button
            key={banner.src}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`Show banner ${idx + 1}`}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              idx === activeIndex
                ? "w-7 bg-espresso-900"
                : "w-2 bg-espresso-900/35 hover:bg-espresso-900/60"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
