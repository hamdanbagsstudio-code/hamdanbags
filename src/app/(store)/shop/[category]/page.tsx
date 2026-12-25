import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import ShopView from "@/components/ShopView";
import { CATEGORY_INFO, getCategory, PRODUCTS } from "@/data/products";

type Props = { params: Promise<{ category: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORY_INFO.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = getCategory((await params).category);
  return { title: category?.name, description: category?.blurb };
}

export default async function CategoryPage({ params }: Props) {
  const category = getCategory((await params).category);
  if (!category) notFound();

  return (
    <>
      <PageHeader
        title={category.name}
        intro={category.blurb}
        trail={[{ href: "/shop", label: "All bags" }]}
      />
      <ShopView
        products={PRODUCTS.filter((p) => p.category === category.name)}
        activeCategory={category.slug}
      />
    </>
  );
}
