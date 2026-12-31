import Link from "next/link";
import { notFound } from "next/navigation";
import OrderTable, { OrderRow } from "@/components/admin/OrderTable";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export default async function CustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  if (!/^[1-9]\d{0,8}$/.test(id)) notFound();
  const sql = db();
  const [[customer], orders] = await sql.transaction(
    [
      sql`select name, email, phone from customers where id = ${Number(id)}`,
      sql`select id, number, name, status, total, created_at from orders
          where customer_id = ${Number(id)} order by created_at desc limit 200`,
    ],
    { readOnly: true },
  );
  if (!customer) notFound();
  return (
    <>
      <Link href="/admin/customers" prefetch={false} className="link">
        All customers
      </Link>
      <h1 className="title-lg mt-3">{customer.name}</h1>
      <p className="mt-2 mb-8">
        <a href={`mailto:${customer.email}`} className="link">
          {customer.email}
        </a>
        <br />
        <a href={`tel:+91${customer.phone}`} className="link">
          {customer.phone}
        </a>
      </p>
      <h2 className="title-md mb-3">Orders</h2>
      <OrderTable orders={orders as OrderRow[]} />
    </>
  );
}
