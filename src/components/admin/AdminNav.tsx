"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/settings", label: "Settings" },
];

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Admin"
      className="wrap flex gap-6 overflow-x-auto font-medium"
    >
      {LINKS.map(({ href, label }) => {
        const active =
          href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            // Admin pages read the database, so they load only when opened.
            prefetch={false}
            aria-current={active ? "page" : undefined}
            className={`py-3 border-b-2 whitespace-nowrap hover:text-brand-700 ${
              active ? "border-brand-600 text-brand-700" : "border-transparent"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
