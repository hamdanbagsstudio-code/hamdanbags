import React from "react";
import Link from "next/link";

export default function EmptyState({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return (
    <div className="bg-brand-50 bag-shape text-center px-6 py-16">
      <p className="title-md">{title}</p>
      <p className="mt-2 mb-6 text-ink-soft">{text}</p>
      <Link href="/shop" className="btn">
        Shop all bags
      </Link>
    </div>
  );
}
