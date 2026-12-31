import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import ShopView from "@/components/ShopView";
import { getStore, summarize } from "@/lib/store";

export const metadata: Metadata = {
  title: "All bags",
  description: "Every bag in the collection, in one place.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const { q } = await searchParams;
  const store = await getStore();
  const query = ((Array.isArray(q) ? q[0] : q) ?? "").trim().slice(0, 80);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const products = store.products.filter((p) => {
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
      <ShopView
        key={query}
        products={products.map(summarize)}
        categories={store.categories}
      />
    </>
  );
}
