import React from "react";
import Image from "next/image";
import Link from "next/link";
import { CATEGORY_INFO } from "@/data/products";
import { POLICIES } from "@/data/policies";
import { SITE } from "@/data/site";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { href: "/shop", label: "All bags" },
      ...CATEGORY_INFO.map((c) => ({ href: `/shop/${c.slug}`, label: c.name })),
    ],
  },
  {
    title: "Studio",
    links: [
      { href: "/about", label: "About us" },
      { href: "/contact", label: "Contact" },
      { href: "/wishlist", label: "Wishlist" },
    ],
  },
  {
    title: "Policies",
    links: POLICIES.map((p) => ({
      href: `/policies/${p.slug}`,
      label: p.title,
    })),
  },
];

export default function Footer() {
  return (
    <footer className="bg-brand-100">
      <div className="wrap pt-14 pb-8">
        <div className="grid grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] gap-x-6 gap-y-10">
          <div className="col-span-2 lg:col-span-1">
            <Image
              src="/images/logo.png"
              alt="Hamdan Bags Studio. Your bag, your story."
              width={800}
              height={574}
              unoptimized
              className="w-44 h-auto"
            />
            <p className="mt-5">
              <a href={`mailto:${SITE.email}`} className="link">
                {SITE.email}
              </a>
              <br />
              <span className="text-ink-soft">{SITE.hours}</span>
            </p>
            {SITE.instagram && (
              <a
                href={SITE.instagram}
                target="_blank"
                rel="noreferrer"
                className="link inline-block mt-3"
              >
                Follow us on Instagram
              </a>
            )}
          </div>

          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="text-lg font-medium mb-2">{column.title}</h2>
              <ul>
                {column.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="inline-block py-1.5 text-ink-soft hover:text-brand-700 hover:underline underline-offset-4"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <p className="mt-12 pt-6 border-t border-brand-200 text-sm text-ink-soft">
          © {new Date().getFullYear()} {SITE.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
