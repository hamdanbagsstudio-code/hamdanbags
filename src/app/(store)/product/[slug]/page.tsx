import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/PageHeader";
import ProductDetail from "@/components/ProductDetail";
import ProductGrid from "@/components/ProductGrid";
import { getStore, similarProducts, summarize } from "@/lib/store";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getStore()).products.map((p) => ({ slug: p.slug }));
}

async function find(params: Props["params"]) {
  const { slug } = await params;
  const { products } = await getStore();
  return { products, product: products.find((p) => p.slug === slug) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { product } = await find(params);
  return { title: product?.name, description: product?.description };
}

export default async function ProductPage({ params }: Props) {
  const { product, products } = await find(params);
  if (!product) notFound();
  const similar = similarProducts(products, product);

  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs
          trail={[
            { href: "/shop", label: "All bags" },
            { href: `/shop/${product.categorySlug}`, label: product.category },
          ]}
          current={product.name}
        />
      </div>
      <ProductDetail key={product.id} product={product} />
      {similar.length > 0 && (
        <section className="section wrap">
          <h2 className="title-lg mb-8 sm:mb-10">You may also like</h2>
          <ProductGrid products={similar.map(summarize)} />
        </section>
      )}
    </>
  );
}
