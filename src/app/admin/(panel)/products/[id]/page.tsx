import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteProduct } from "@/app/admin/actions";
import ActionForm from "@/components/admin/ActionForm";
import ProductForm, { EditableProduct } from "@/components/admin/ProductForm";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

/** /admin/products/new adds a bag; /admin/products/12 edits one. */
export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const isNew = id === "new";
  if (!isNew && !/^[1-9]\d{0,8}$/.test(id)) notFound();
  const sql = db();
  const [categories, [product]] = await sql.transaction(
    [
      sql`select id, name from categories order by position, id`,
      sql`select id, updated_at::text as version, name, subtitle, category_id as "categoryId", price,
                 original_price as "originalPrice", badge, description, dimensions, material,
                 images, active, position,
                 (select jsonb_agg(jsonb_build_object('name', name, 'hex', hex, 'stock', stock) order by position)
                  from product_colors where product_id = products.id) as colors
          from products where id = ${isNew ? 0 : Number(id)}`,
    ],
    { readOnly: true },
  );
  if (!isNew && !product) notFound();

  return (
    <>
      <Link href="/admin/products" prefetch={false} className="link">
        All products
      </Link>
      <h1 className="title-lg mt-3 mb-8">
        {isNew ? "Add a bag" : product.name}
      </h1>
      <ProductForm
        product={isNew ? undefined : (product as EditableProduct)}
        categories={categories as { id: number; name: string }[]}
      />
      {!isNew && (
        <section className="mt-14 pt-8 border-t border-brand-200">
          <h2 className="title-md">Delete this bag</h2>
          <p className="mt-1 mb-4 text-ink-soft">
            To take it off sale for now, untick “Show in the shop” instead. Past
            orders keep its name and price.
          </p>
          <ActionForm
            action={deleteProduct}
            button="Delete bag"
            buttonClass="btn btn-line"
            confirm={`Delete ${product.name} and its photos? This can't be undone.`}
          >
            <input type="hidden" name="id" value={product.id} />
          </ActionForm>
        </section>
      )}
    </>
  );
}
