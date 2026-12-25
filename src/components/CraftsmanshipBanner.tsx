"use client";

import React from "react";
import { Award, Gem, Gift, ShieldCheck } from "lucide-react";

const PILLARS = [
  {
    icon: Gem,
    title: "Full-Grain Calfskin",
    description:
      "Ethically sourced, vegetable-tanned leathers chosen for their buttery hand-feel and lasting structure.",
  },
  {
    icon: Award,
    title: "Rose-Gold Hardware",
    description:
      "Custom-cast clasps and zippers plated for tarnish resistance and a luminous champagne sheen.",
  },
  {
    icon: Gift,
    title: "Signature Blush Boxing",
    description:
      "Every piece arrives nestled in a cotton dust bag and our keepsake petal-pink presentation box.",
  },
  {
    icon: ShieldCheck,
    title: "2-Year Atelier Care",
    description:
      "Backed by our complimentary stitching and hardware care guarantee for complete peace of mind.",
  },
];

export default function CraftsmanshipBanner() {
  return (
    <section
      id="craftsmanship"
      className="py-16 sm:py-20 bg-gradient-to-b from-blush-50 to-blush-100/70 border-y border-blush-200/70"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blush-600">
            The Hamdan Standard
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-espresso-900">
            Designed to be carried for decades
          </h2>
          <p className="text-sm sm:text-base text-espresso-700">
            Every silhouette balances architectural poise with everyday
            practicality—finished by hand in small batches.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="bg-white/90 backdrop-blur-xs rounded-3xl p-6 border border-blush-200/80 shadow-xs hover:shadow-md transition-shadow"
              >
                <div className="w-11 h-11 rounded-2xl bg-blush-100 text-blush-600 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-espresso-900 mb-2">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-sm text-espresso-700 leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
