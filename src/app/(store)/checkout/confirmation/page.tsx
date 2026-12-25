import type { Metadata } from "next";
import ConfirmationView from "@/components/ConfirmationView";

export const metadata: Metadata = {
  title: "Order summary",
  robots: { index: false },
};

export default function ConfirmationPage() {
  return <ConfirmationView />;
}
