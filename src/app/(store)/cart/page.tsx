import type { Metadata } from "next";
import CartView from "@/components/CartView";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = { title: "Your bag" };

export default function CartPage() {
  return (
    <>
      <PageHeader title="Your bag" />
      <CartView />
    </>
  );
}
