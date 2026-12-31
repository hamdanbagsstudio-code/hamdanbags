import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import ShopView from "@/components/ShopView";
import { getStore, summarize } from "@/lib/store";

type Props = { params: Promise<{ category: string }> };

export async function generateStaticParams() {
  return (await getStore()).categories.map((c) => ({ category: c.slug }));
}

async function find(params: Props["params"]) {
  const { category: slug } = await params;
  const { categories, products } = await getStore();
  return {
    categories,
    category: categories.find((c) => c.slug === slug),
    products: products.filter((p) => p.categorySlug === slug),
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await find(params);
  return { title: category?.name, description: category?.blurb };
}

export default async function CategoryPage({ params }: Props) {
  const { category, categories, products } = await find(params);
  if (!category) notFound();

  return (
    <>
      <PageHeader
        title={category.name}
        intro={category.blurb}
        trail={[{ href: "/shop", label: "All bags" }]}
      />
      <ShopView
        products={products.map(summarize)}
        categories={categories}
        activeCategory={category.slug}
      />
    </>
  );
}
