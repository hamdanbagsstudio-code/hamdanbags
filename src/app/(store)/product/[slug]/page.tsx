import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/PageHeader";
import ProductDetail from "@/components/ProductDetail";
import ProductGrid from "@/components/ProductGrid";
import {
  categoryHref,
  getProduct,
  PRODUCTS,
  similarProducts,
} from "@/data/products";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = getProduct((await params).slug);
  return { title: product?.name, description: product?.description };
}

export default async function ProductPage({ params }: Props) {
  const product = getProduct((await params).slug);
  if (!product) notFound();

  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs
          trail={[
            { href: "/shop", label: "All bags" },
            { href: categoryHref(product.category), label: product.category },
          ]}
          current={product.name}
        />
      </div>
      <ProductDetail key={product.id} product={product} />
      <section className="section wrap">
        <h2 className="title-lg mb-8 sm:mb-10">You may also like</h2>
        <ProductGrid products={similarProducts(product)} />
      </section>
    </>
  );
}
