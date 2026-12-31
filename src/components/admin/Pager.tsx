import React from "react";
import Link from "next/link";

export const PAGE_SIZE = 50;

export function pageNumber(value: string | string[] | undefined) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 && n < 100_000 ? n : 1;
}

export default function Pager({
  page,
  hasMore,
  href,
}: {
  page: number;
  hasMore: boolean;
  href: (page: number) => string;
}) {
  if (page === 1 && !hasMore) return null;
  return (
    <nav aria-label="Pages" className="mt-6 flex gap-6">
      {page > 1 && (
        <Link href={href(page - 1)} prefetch={false} className="link py-2">
          Newer
        </Link>
      )}
      {hasMore && (
        <Link href={href(page + 1)} prefetch={false} className="link py-2">
          Older
        </Link>
      )}
    </nav>
  );
}
