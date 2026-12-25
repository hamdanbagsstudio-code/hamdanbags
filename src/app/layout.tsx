import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import CartDrawer from "@/components/CartDrawer";
import ProductModal from "@/components/ProductModal";
import Toast from "@/components/Toast";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "HAMDAN | Luxury Handbags & Leather Goods",
  description:
    "Discover Hamdan's curated collection of structured leather totes, quilted crossbodies, and evening clutches in luminous petal blush and warm ivory.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${plusJakarta.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-ivory-50 text-espresso-900">
        <StoreProvider>
          {children}
          <CartDrawer />
          <ProductModal />
          <Toast />
        </StoreProvider>
      </body>
    </html>
  );
}
