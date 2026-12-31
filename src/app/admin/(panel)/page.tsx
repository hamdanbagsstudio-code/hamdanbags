import Link from "next/link";
import OrderTable, { OrderRow } from "@/components/admin/OrderTable";
import { db } from "@/lib/db";
import { formatINR } from "@/lib/format";
import { requireAdmin } from "@/lib/session";

export default async function DashboardPage() {
  await requireAdmin();
  const sql = db();
  const [[stats], recent, low] = await sql.transaction(
    [
      sql`with m as (select date_trunc('month', now() at time zone 'Asia/Kolkata')
                              at time zone 'Asia/Kolkata' as start)
          select coalesce(sum(total) filter (where paid_at >= m.start and status <> 'cancelled'), 0)::float8 as sales,
                 (count(*) filter (where paid_at >= m.start and status <> 'cancelled'))::int as sold,
                 (count(*) filter (where status = 'paid'))::int as "toSend",
                 (count(*) filter (where status = 'pending'))::int as unpaid
          from orders, m`,
      sql`select id, number, name, status, total, created_at from orders
          order by created_at desc limit 8`,
      sql`select p.id, p.name, c.name as color, c.stock from product_colors c
          join products p on p.id = c.product_id
          where p.active and c.stock <= 3 order by c.stock, p.name limit 12`,
    ],
    { readOnly: true },
  );

  const cards = [
    { label: "Sales this month", value: formatINR(stats.sales) },
    { label: "Orders paid this month", value: stats.sold },
    {
      label: "Paid, to send",
      value: stats.toSend,
      href: "/admin/orders?status=paid",
    },
    {
      label: "Unpaid",
      value: stats.unpaid,
      href: "/admin/orders?status=pending",
    },
  ];

  return (
    <>
      <h1 className="title-lg mb-8">Dashboard</h1>
      <dl className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="bg-brand-100 bag-shape p-5 flex flex-col gap-1"
          >
            <dt className="text-ink-soft">
              {c.href ? (
                <Link href={c.href} prefetch={false} className="link">
                  {c.label}
                </Link>
              ) : (
                c.label
              )}
            </dt>
            <dd className="font-display text-3xl font-medium">{c.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-12 grid lg:grid-cols-[2fr_1fr] gap-12 items-start">
        <section className="min-w-0">
          <h2 className="title-md mb-3">Latest orders</h2>
          <OrderTable orders={recent as OrderRow[]} />
        </section>
        <section>
          <h2 className="title-md mb-3">Running low</h2>
          {low.length === 0 ? (
            <p className="text-ink-soft">Every colour has more than 3 left.</p>
          ) : (
            <ul>
              {low.map((l) => (
                <li
                  key={`${l.id}-${l.color}`}
                  className="py-2.5 border-t border-brand-200 flex justify-between gap-4"
                >
                  <Link
                    href={`/admin/products/${l.id}`}
                    prefetch={false}
                    className="link"
                  >
                    {l.name}, {l.color}
                  </Link>
                  <span className="whitespace-nowrap">{l.stock} left</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
