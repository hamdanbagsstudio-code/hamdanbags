import type { Metadata } from "next";
import Link from "next/link";
import StoreShell from "@/components/StoreShell";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <StoreShell>
      <div className="wrap section text-center">
        <h1 className="title-lg">We can&apos;t find that page</h1>
        <p className="mt-3 mb-8 text-lg text-ink-soft">
          The link may be old, or the bag may no longer be available.
        </p>
        <Link href="/shop" className="btn">
          Shop all bags
        </Link>
      </div>
    </StoreShell>
  );
}
