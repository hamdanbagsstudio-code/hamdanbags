import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { formatINR } from "@/lib/format";
import { requireAdmin } from "@/lib/session";

export default async function ProductsPage() {
  await requireAdmin();
  const sql = db();
  const products = await sql`
    select p.id, p.name, p.price, p.images[1] as image, p.active, k.name as category,
           coalesce((select sum(stock) from product_colors where product_id = p.id), 0)::int as stock
    from products p join categories k on k.id = p.category_id
    order by p.position, p.id desc`;
  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="title-lg">Products</h1>
        <Link href="/admin/products/new" prefetch={false} className="btn">
          Add a bag
        </Link>
      </div>
      {products.length === 0 && (
        <p className="text-ink-soft">No bags yet. Add the first one.</p>
      )}
      <ul>
        {products.map((p) => (
          <li
            key={p.id}
            className="relative py-4 border-t border-brand-200 flex items-center gap-4 hover:bg-brand-50"
          >
            <span className="relative w-16 h-16 shrink-0 bg-brand-100 rounded-b-xl overflow-hidden">
              {p.image && (
                <Image
                  src={p.image}
                  alt=""
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              )}
            </span>
            <span className="flex-1 min-w-0">
              <Link
                href={`/admin/products/${p.id}`}
                prefetch={false}
                className="font-display text-lg font-medium after:absolute after:inset-0 hover:text-brand-700"
              >
                {p.name}
              </Link>
              <span className="block text-ink-soft">
                {p.category}, {p.stock} in stock
                {!p.active && ", hidden from the shop"}
              </span>
            </span>
            <span className="font-semibold">{formatINR(p.price)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
