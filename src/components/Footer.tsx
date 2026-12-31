import React from "react";
import Image from "next/image";
import Link from "next/link";
import { phoneLink, whatsappLink } from "@/lib/contact";
import type { Store } from "@/lib/store";

export default function Footer({ store }: { store: Store }) {
  const { settings, categories, policies } = store;
  const columns = [
    {
      title: "Shop",
      links: [
        { href: "/shop", label: "All bags" },
        ...categories.map((c) => ({ href: `/shop/${c.slug}`, label: c.name })),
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
      links: policies.map((p) => ({
        href: `/policies/${p.slug}`,
        label: p.title,
      })),
    },
  ];

  return (
    <footer className="bg-brand-100">
      <div className="wrap pt-14 pb-8">
        <div className="grid grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] gap-x-6 gap-y-10">
          <div className="col-span-2 lg:col-span-1">
            <Image
              src="/images/logo.png"
              alt={`${settings.name}. ${settings.tagline}`}
              width={800}
              height={574}
              unoptimized
              className="w-44 h-auto"
            />
            <address className="mt-5 not-italic text-ink-soft whitespace-pre-line">
              {settings.address}
            </address>
            <p className="mt-3 text-ink-soft">{settings.hours}</p>
            <ul className="mt-3">
              {[
                settings.phone && [phoneLink(settings.phone), settings.phone],
                [`mailto:${settings.email}`, settings.email],
                settings.phone && [whatsappLink(settings.phone), "WhatsApp"],
                settings.instagram && [settings.instagram, "Instagram"],
                settings.facebook && [settings.facebook, "Facebook"],
              ]
                .filter((l) => Array.isArray(l))
                .map(([href, label]) => (
                  <li key={label}>
                    <a
                      href={href}
                      {...(href.startsWith("https:") && {
                        target: "_blank",
                        rel: "noreferrer",
                      })}
                      className="link inline-block py-1.5 break-all"
                    >
                      {label}
                    </a>
                  </li>
                ))}
            </ul>
          </div>

          {columns.map((column) => (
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
          © {new Date().getFullYear()} {settings.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
