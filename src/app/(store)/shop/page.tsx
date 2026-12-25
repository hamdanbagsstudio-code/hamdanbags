import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import ShopView from "@/components/ShopView";
import { PRODUCTS } from "@/data/products";

export const metadata: Metadata = {
  title: "All bags",
  description: "Every bag from Hamdan Bags Studio, from clutches to weekenders.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim() ?? "";
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const products = PRODUCTS.filter((p) => {
    const text = [
      p.name,
      p.subtitle,
      p.category,
      p.material,
      p.description,
      ...p.colors.map((c) => c.name),
    ]
      .join(" ")
      .toLowerCase();
    // "totes" should find "tote"
    return words.every((w) => text.includes(w.replace(/(?<=\w{3})s$/, "")));
  });

  return (
    <>
      <PageHeader
        title={query ? `Results for “${query}”` : "All bags"}
        intro={
          query
            ? undefined
            : "The whole collection in one place. Filter by category or price to narrow it down."
        }
        trail={query ? [{ href: "/shop", label: "All bags" }] : []}
      />
      <ShopView key={query} products={products} />
    </>
  );
}
