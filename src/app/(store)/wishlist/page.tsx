import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import WishlistView from "@/components/WishlistView";

export const metadata: Metadata = { title: "Wishlist" };

export default function WishlistPage() {
  return (
    <>
      <PageHeader title="Wishlist" />
      <WishlistView />
    </>
  );
}
