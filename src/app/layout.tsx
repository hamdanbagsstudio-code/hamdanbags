import type { Metadata } from "next";
import { Figtree, Jost } from "next/font/google";
import "./globals.css";
import { photoUrl } from "@/lib/photo";
import { getStore } from "@/lib/store";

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

export async function generateMetadata(): Promise<Metadata> {
  const { settings, home } = await getStore();
  return {
    title: {
      default: [settings.name, settings.tagline].filter(Boolean).join(" | "),
      template: `%s | ${settings.name}`,
    },
    description: home.hero.text,
    openGraph: {
      type: "website",
      siteName: settings.name,
      locale: "en_IN",
      // JPEG, because some apps can't preview WebP.
      images: settings.shareImage
        ? [photoUrl(settings.shareImage, 1200).replace("f_webp", "f_jpg")]
        : undefined,
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jost.variable} ${figtree.variable}`}>
      <body>{children}</body>
    </html>
  );
}
