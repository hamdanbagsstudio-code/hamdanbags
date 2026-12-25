import type { Metadata } from "next";
import { Figtree, Jost } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";

const jost = Jost({
  subsets: ["latin", "latin-ext"],
  variable: "--font-jost",
  display: "swap",
});

const figtree = Figtree({
  subsets: ["latin", "latin-ext"],
  variable: "--font-figtree",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Hamdan Bags Studio | Your bag, your story",
    template: "%s | Hamdan Bags Studio",
  },
  description:
    "Totes, crossbody bags, clutches, backpacks and weekenders from Hamdan Bags Studio.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jost.variable} ${figtree.variable}`}>
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
