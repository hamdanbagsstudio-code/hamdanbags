"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { maxQuantity, useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";
import type { BagProduct } from "@/lib/types";
import { QuantityStepper } from "@/components/CartLines";
import Price from "@/components/Price";
import WishlistButton from "@/components/WishlistButton";

const LOW_STOCK = 5;

export default function ProductDetail({ product }: { product: BagProduct }) {
  const { addToCart, shipping } = useStore();
  const router = useRouter();
  const images = product.images;
  const [photo, setPhoto] = useState(0);
  const [color, setColor] = useState(
    product.colors.find((c) => c.stock > 0) ?? product.colors[0],
  );
  const [quantity, setQuantity] = useState(1);

  const available = color.stock > 0;
  const stockText = !available
    ? product.inStock
      ? "Sold out in this colour"
      : "Out of stock"
    : color.stock <= LOW_STOCK
      ? `Only ${color.stock} left`
      : "In stock";

  const details = [
    {
      title: "Size and material",
      body: [product.dimensions, product.material].filter(Boolean),
    },
    {
      title: "Shipping and returns",
      body:
        shipping.freeShippingFrom === null
          ? []
          : [
              `Free shipping on orders of ${formatINR(shipping.freeShippingFrom)} or more.`,
            ],
      links: [
        { href: "/policies/shipping", label: "Shipping policy" },
        { href: "/policies/returns", label: "Returns policy" },
      ],
    },
  ];

  return (
    <div className="wrap pt-6 grid lg:grid-cols-[1.15fr_1fr] gap-8 lg:gap-16 items-start">
      <div className="lg:sticky lg:top-26">
        <div className="relative aspect-square bag-shape bg-brand-100">
          <Image
            src={images[photo]}
            alt={photo === 0 ? product.name : `Close-up of ${product.name}`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 55vw"
            className="object-cover"
          />
        </div>
        {images.length > 1 && (
          <div className="mt-3 flex gap-3">
            {images.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setPhoto(i)}
                aria-label={`Show photo ${i + 1} of ${images.length}`}
                aria-current={photo === i}
                className={`relative w-20 h-20 overflow-hidden rounded-b-2xl border-2 ${
                  photo === i ? "border-brand-600" : "border-transparent"
                }`}
              >
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <div className="flex items-start justify-between gap-4">
          <div>
            <Link href={`/shop/${product.categorySlug}`} className="link">
              {product.category}
            </Link>
            <h1 className="title-lg mt-2">{product.name}</h1>
          </div>
          <WishlistButton product={product} className="bg-brand-100 mt-1" />
        </div>
        <p className="mt-3 text-2xl">
          <Price product={product} />
        </p>
        <p className="mt-5 text-lg text-ink-soft">{product.description}</p>

        <fieldset className="mt-7">
          <legend className="font-medium mb-2.5">
            Colour: <span className="text-ink-soft">{color.name}</span>
          </legend>
          <div className="flex flex-wrap gap-3">
            {product.colors.map((c) => (
              <label
                key={c.name}
                title={c.name}
                className="grid place-items-center w-11 h-11 rounded-full border-2 border-transparent has-checked:border-brand-600 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-600 cursor-pointer"
              >
                <input
                  type="radio"
                  name="colour"
                  value={c.name}
                  checked={color.name === c.name}
                  onChange={() => {
                    setColor(c);
                    setQuantity(1);
                  }}
                  aria-label={c.name}
                  className="sr-only"
                />
                <span
                  className="w-8 h-8 rounded-full border border-ink/25"
                  style={{ backgroundColor: c.hex }}
                />
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-7 flex items-center gap-4">
          <QuantityStepper
            label="Quantity"
            quantity={quantity}
            max={maxQuantity(color)}
            onChange={(d) => setQuantity((q) => q + d)}
          />
          <p
            className={`font-medium ${
              stockText === "In stock" ? "text-ink-soft" : "text-brand-700"
            }`}
          >
            {stockText}
          </p>
        </div>

        <div className="mt-5 grid sm:grid-cols-2 gap-3">
          <button
            type="button"
            disabled={!available}
            onClick={() => addToCart(product, color, quantity)}
            className="btn"
          >
            Add to bag
          </button>
          <button
            type="button"
            disabled={!available}
            onClick={() => {
              addToCart(product, color, quantity, false);
              router.push("/checkout");
            }}
            className="btn btn-line"
          >
            Buy now
          </button>
        </div>

        <div className="mt-9 border-t border-brand-200">
          {details
            .filter((d) => d.body.length > 0 || d.links)
            .map((d, i) => (
              <details
                key={d.title}
                open={i === 0}
                className="group border-b border-brand-200"
              >
                <summary className="flex justify-between items-center py-4 font-display text-lg font-medium list-none [&::-webkit-details-marker]:hidden">
                  {d.title}
                  <span
                    aria-hidden
                    className="text-2xl leading-none text-brand-600 transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <div className="pb-5 space-y-1 text-ink-soft">
                  {d.body.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                  {d.links && (
                    <p className="flex gap-5 pt-2">
                      {d.links.map((l) => (
                        <Link key={l.href} href={l.href} className="link">
                          {l.label}
                        </Link>
                      ))}
                    </p>
                  )}
                </div>
              </details>
            ))}
        </div>
      </div>
    </div>
  );
}
