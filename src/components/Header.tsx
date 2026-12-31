"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";
import type { Promo } from "@/lib/types";

/** The bar only has room for a few; the menu and footer list them all. */
const MAX_IN_BAR = 6;
const INFO_LINKS = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

function CountBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span className="absolute top-0.5 right-0 min-w-5 h-5 px-1 rounded-full bg-brand-300 text-ink text-xs font-semibold grid place-items-center">
      {count}
    </span>
  );
}

export default function Header({
  name,
  categories,
  offer,
}: {
  name: string;
  categories: { slug: string; name: string }[];
  offer?: Promo;
}) {
  const { ready, totalItems, wishlist, openCart, shipping } = useStore();
  const shopLinks = [
    { href: "/shop", label: "All bags" },
    ...categories.map((c) => ({ href: `/shop/${c.slug}`, label: c.name })),
  ];
  // Pages are built ahead of time, so the end date is checked in the browser.
  const offerOpen =
    offer && !(ready && offer.endsAt && Date.parse(offer.endsAt) <= Date.now());
  const pathname = usePathname();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const menuRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    menuRef.current?.close();
    setSearchOpen(false);
  }, [pathname]);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    setSearchOpen(false);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  const linkClass = (href: string) =>
    `py-2 border-b-2 transition-colors hover:text-brand-600 ${
      pathname === href
        ? "border-brand-600 text-brand-700"
        : "border-transparent"
    }`;

  return (
    <>
      {(shipping.freeShippingFrom !== null || offerOpen) && (
        <p className="bg-brand-100 text-ink text-sm text-center px-4 py-2">
          {shipping.freeShippingFrom !== null && (
            <>
              Free shipping on orders of {formatINR(shipping.freeShippingFrom)}{" "}
              or more.{" "}
            </>
          )}
          {offerOpen && (
            <span className="inline-block">
              Use <strong>{offer.code}</strong> for {offer.percent}% off
              {offer.minOrder > 0 &&
                ` orders over ${formatINR(offer.minOrder)}`}
              .
            </span>
          )}
        </p>
      )}

      <header className="sticky top-0 z-40 bg-white border-b border-brand-100">
        <div className="wrap h-20 grid grid-cols-[1fr_auto_1fr] xl:grid-cols-[auto_1fr_auto] items-center gap-4 xl:gap-8">
          <button
            type="button"
            onClick={() => menuRef.current?.showModal()}
            aria-label="Open menu"
            className="icon-btn -ml-2.5 xl:hidden"
          >
            <Menu className="w-6 h-6" />
          </button>

          <Link href="/" className="block shrink-0">
            <Image
              src="/images/logo-mark.png"
              alt={`${name} home`}
              width={600}
              height={349}
              priority
              unoptimized
              className="h-14 lg:h-16 w-auto max-w-none"
            />
          </Link>

          <nav
            aria-label="Main"
            className="hidden xl:flex items-center justify-center gap-5 2xl:gap-7 font-medium whitespace-nowrap"
          >
            {shopLinks.slice(0, MAX_IN_BAR + 1).map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={pathname === l.href ? "page" : undefined}
                className={linkClass(l.href)}
              >
                {l.label}
              </Link>
            ))}
            <span aria-hidden className="w-px h-5 bg-brand-200" />
            {INFO_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={pathname === l.href ? "page" : undefined}
                className={linkClass(l.href)}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center justify-end -mr-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen((open) => !open)}
              aria-expanded={searchOpen}
              aria-label="Search bags"
              className="icon-btn"
            >
              {searchOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Search className="w-5 h-5" />
              )}
            </button>
            <Link
              href="/wishlist"
              aria-label={`Wishlist, ${wishlist.length} saved`}
              className="icon-btn max-sm:hidden"
            >
              <Heart className="w-5 h-5" />
              <CountBadge count={wishlist.length} />
            </Link>
            <button
              type="button"
              onClick={openCart}
              aria-label={`Open your bag, ${totalItems} ${
                totalItems === 1 ? "item" : "items"
              }`}
              className="icon-btn"
            >
              <ShoppingBag className="w-5 h-5" />
              <CountBadge count={totalItems} />
            </button>
          </div>
        </div>

        {searchOpen && (
          <form
            onSubmit={handleSearch}
            role="search"
            className="absolute inset-x-0 top-full bg-white border-b border-brand-100"
          >
            <div className="wrap py-4 flex gap-2">
              <input
                type="search"
                name="q"
                id="site-search"
                autoFocus
                aria-label="Search bags"
                placeholder="Try tote, quilted or satin"
                className="field"
              />
              <button type="submit" className="btn">
                Search
              </button>
            </div>
          </form>
        )}
      </header>

      <dialog
        ref={menuRef}
        aria-label="Menu"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="drawer inset-y-0 left-0 right-auto w-[min(22rem,88vw)] [--from:-100%]"
      >
        <div className="min-h-full p-6 flex flex-col gap-8">
          <div className="flex items-center justify-between">
            <Image
              src="/images/logo-mark.png"
              alt=""
              width={600}
              height={349}
              unoptimized
              className="h-14 w-auto"
            />
            <button
              type="button"
              onClick={() => menuRef.current?.close()}
              aria-label="Close menu"
              className="icon-btn -mr-2.5"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <nav aria-label="Menu" className="flex flex-col">
            {shopLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => menuRef.current?.close()}
                className="font-display text-2xl font-medium py-2.5 border-b border-brand-100"
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-6 flex flex-col text-lg">
              {[
                { href: "/wishlist", label: "Wishlist" },
                { href: "/cart", label: "Your bag" },
                ...INFO_LINKS,
              ].map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => menuRef.current?.close()}
                  className="py-2.5"
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </nav>
        </div>
      </dialog>
    </>
  );
}
