import Link from "next/link";
import Pager, { PAGE_SIZE, pageNumber } from "@/components/admin/Pager";
import { db } from "@/lib/db";
import { formatINR } from "@/lib/format";
import { requireAdmin } from "@/lib/session";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const page = pageNumber((await searchParams).page);
  const sql = db();
  const rows = await sql`
    select c.id, c.name, c.email, c.phone, o.orders, o.spent
    from (select * from customers order by id desc
          limit ${PAGE_SIZE + 1} offset ${(page - 1) * PAGE_SIZE}) c
    cross join lateral (
      select count(*)::int as orders,
             coalesce(sum(total) filter (where paid_at is not null and status <> 'cancelled'), 0)::float8 as spent
      from orders where customer_id = c.id) o
    order by c.id desc`;
  return (
    <>
      <h1 className="title-lg mb-6">Customers</h1>
      {rows.length === 0 ? (
        <p className="text-ink-soft">
          Customers appear here after their first order.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="text-sm text-ink-soft">
              <tr>
                {["Name", "Email", "Phone", "Orders"].map((h) => (
                  <th key={h} scope="col" className="py-2 pr-4 font-medium">
                    {h}
                  </th>
                ))}
                <th scope="col" className="py-2 font-medium text-right">
                  Paid in total
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, PAGE_SIZE).map((c) => (
                <tr key={c.id} className="border-t border-brand-200">
                  <td className="py-3 pr-4">
                    <Link
                      href={`/admin/customers/${c.id}`}
                      prefetch={false}
                      className="link"
                    >
                      {c.name}
                    </Link>
                  </td>
                  <td className="py-3 pr-4">{c.email}</td>
                  <td className="py-3 pr-4">{c.phone}</td>
                  <td className="py-3 pr-4">{c.orders}</td>
                  <td className="py-3 text-right font-semibold">
                    {formatINR(c.spent)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager
        page={page}
        hasMore={rows.length > PAGE_SIZE}
        href={(p) => `/admin/customers?page=${p}`}
      />
    </>
  );
}
