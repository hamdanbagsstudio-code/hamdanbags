import React from "react";
import Link from "next/link";

export interface Crumb {
  href: string;
  label: string;
}

export function Breadcrumbs({
  trail,
  current,
}: {
  trail: Crumb[];
  current: string;
}) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
      <ol className="flex flex-wrap gap-x-2">
        {[{ href: "/", label: "Home" }, ...trail].map((c) => (
          <li key={c.href} className="flex gap-x-2">
            <Link
              href={c.href}
              className="hover:text-brand-700 hover:underline"
            >
              {c.label}
            </Link>
            <span aria-hidden>/</span>
          </li>
        ))}
        <li aria-current="page" className="text-ink">
          {current}
        </li>
      </ol>
    </nav>
  );
}

export default function PageHeader({
  title,
  intro,
  trail = [],
}: {
  title: string;
  intro?: string;
  trail?: Crumb[];
}) {
  return (
    <div className="bg-brand-100">
      <div className="wrap pt-6 pb-10 sm:pb-14">
        <Breadcrumbs trail={trail} current={title} />
        <h1 className="title-lg mt-6 sm:mt-10">{title}</h1>
        {intro && (
          <p className="mt-3 text-lg text-ink-soft max-w-2xl">{intro}</p>
        )}
      </div>
    </div>
  );
}
