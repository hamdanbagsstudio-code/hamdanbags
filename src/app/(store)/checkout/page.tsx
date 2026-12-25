import type { Metadata } from "next";
import CheckoutView from "@/components/CheckoutView";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <>
      <PageHeader
        title="Checkout"
        trail={[{ href: "/cart", label: "Your bag" }]}
      />
      <CheckoutView />
    </>
  );
}
