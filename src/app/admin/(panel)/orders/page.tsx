import Link from "next/link";
import OrderTable, {
  OrderRow,
  STATUS_LABEL,
} from "@/components/admin/OrderTable";
import Pager, { PAGE_SIZE, pageNumber } from "@/components/admin/Pager";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import type { OrderStatus } from "@/lib/types";

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const query = await searchParams;
  const page = pageNumber(query.page);
  const status =
    typeof query.status === "string" &&
    Object.hasOwn(STATUS_LABEL, query.status)
      ? (query.status as OrderStatus)
      : null;
  const sql = db();
  const rows = await sql`
    select id, number, name, status, total, created_at from orders
    where ${status}::text is null or status = ${status}
    order by created_at desc limit ${PAGE_SIZE + 1} offset ${(page - 1) * PAGE_SIZE}`;
  const href = (s: string | null, p = 1) => {
    const q = new URLSearchParams();
    if (s) q.set("status", s);
    if (p > 1) q.set("page", String(p));
    return `/admin/orders${q.size ? `?${q}` : ""}`;
  };

  return (
    <>
      <h1 className="title-lg mb-6">Orders</h1>
      <nav aria-label="Order status" className="mb-6 flex flex-wrap gap-2">
        {(
          [[null, "All"], ...Object.entries(STATUS_LABEL)] as [
            string | null,
            string,
          ][]
        ).map(([s, label]) => (
          <Link
            key={label}
            href={href(s)}
            prefetch={false}
            aria-current={s === status ? "page" : undefined}
            className={`inline-flex items-center min-h-11 px-4 rounded-full font-medium ${
              s === status ? "bg-brand-300" : "bg-brand-100 hover:bg-brand-200"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>
      <OrderTable orders={rows.slice(0, PAGE_SIZE) as OrderRow[]} />
      <Pager
        page={page}
        hasMore={rows.length > PAGE_SIZE}
        href={(p) => href(status, p)}
      />
    </>
  );
}
