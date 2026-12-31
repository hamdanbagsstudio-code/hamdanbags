import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { updateOrder } from "@/app/admin/actions";
import ActionForm from "@/components/admin/ActionForm";
import { TextInput } from "@/components/admin/fields";
import { StatusTag } from "@/components/admin/OrderTable";
import { TotalsList } from "@/components/OrderSummary";
import { db } from "@/lib/db";
import { formatDate, formatINR } from "@/lib/format";
import { requireAdmin } from "@/lib/session";

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const sql = db();
  const [[order], items] = await sql.transaction(
    [
      sql`select * from orders where id = ${id}`,
      sql`select id, name, color, price, quantity from order_items where order_id = ${id} order by id`,
    ],
    { readOnly: true },
  );
  if (!order) notFound();

  const { address } = order;
  const history = [
    ["Placed", order.created_at],
    ["Paid", order.paid_at],
    ["Shipped", order.shipped_at],
    ["Delivered", order.delivered_at],
    ["Cancelled", order.cancelled_at],
  ].filter(([, at]) => at);

  return (
    <>
      <Link href="/admin/orders" prefetch={false} className="link">
        All orders
      </Link>
      <div className="mt-3 mb-8 flex flex-wrap items-center gap-4">
        <h1 className="title-lg">{order.number}</h1>
        <StatusTag status={order.status} />
      </div>
      <div className="grid lg:grid-cols-[1.5fr_1fr] gap-10 lg:gap-14 items-start">
        <div className="space-y-10">
          <section>
            <h2 className="title-md mb-2">Bags</h2>
            <ul className="divide-y divide-brand-200">
              {items.map((i) => (
                <li key={i.id} className="py-3 flex justify-between gap-4">
                  <span>
                    <span className="block font-medium">{i.name}</span>
                    <span className="text-ink-soft">
                      {i.color}, {i.quantity} × {formatINR(i.price)}
                    </span>
                  </span>
                  <span className="font-semibold">
                    {formatINR(i.price * i.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 pt-4 border-t border-brand-200">
              <TotalsList
                totals={{
                  subtotal: order.subtotal,
                  discount: order.discount,
                  shipping: order.shipping,
                  total: order.total,
                }}
              />
              {order.promo_code && (
                <p className="mt-2 text-ink-soft">
                  Discount code used: {order.promo_code}
                </p>
              )}
            </div>
          </section>
          <section>
            <h2 className="title-md mb-2">Send to</h2>
            <address className="not-italic">
              {[
                order.name,
                address.line1,
                address.line2,
                `${address.city}, ${address.state} ${address.pin}`,
              ]
                .filter(Boolean)
                .map((l, i) => (
                  <span key={i} className="block">
                    {l}
                  </span>
                ))}
            </address>
            <p className="mt-3">
              <a href={`tel:+91${order.phone}`} className="link">
                {order.phone}
              </a>
              <br />
              <a href={`mailto:${order.email}`} className="link break-words">
                {order.email}
              </a>
            </p>
            <p className="mt-3">
              <Link
                href={`/admin/customers/${order.customer_id}`}
                prefetch={false}
                className="link"
              >
                All orders from this email
              </Link>
            </p>
          </section>
        </div>

        <aside className="space-y-8">
          {!["delivered", "cancelled"].includes(order.status) && (
            <section className="bg-brand-50 bag-shape p-6 space-y-6">
              <h2 className="title-md">Next step</h2>
              {/* The key gives each status a fresh form, without old messages. */}
              <ActionForm
                key={order.status}
                action={updateOrder}
                button={
                  order.status === "pending"
                    ? "Mark as paid"
                    : order.status === "paid"
                      ? "Mark as shipped"
                      : "Mark as delivered"
                }
              >
                <input type="hidden" name="id" value={order.id} />
                <input
                  type="hidden"
                  name="status"
                  value={
                    order.status === "pending"
                      ? "paid"
                      : order.status === "paid"
                        ? "shipped"
                        : "delivered"
                  }
                />
                {order.status === "pending" && (
                  <p className="text-ink-soft">
                    This takes the bags out of stock.
                  </p>
                )}
                {order.status === "paid" && (
                  <>
                    <TextInput name="courier" label="Courier" maxLength={80} />
                    <TextInput
                      name="tracking"
                      label="Tracking number"
                      maxLength={80}
                    />
                  </>
                )}
              </ActionForm>
              {order.status !== "shipped" && (
                <ActionForm
                  key={`cancel-${order.status}`}
                  action={updateOrder}
                  button="Cancel order"
                  buttonClass="btn btn-line"
                  confirm={
                    order.status === "paid"
                      ? `Cancel ${order.number}? The bags go back into stock. You need to refund the customer yourself. This can't be undone.`
                      : `Cancel ${order.number}? This can't be undone.`
                  }
                >
                  <input type="hidden" name="id" value={order.id} />
                  <input type="hidden" name="status" value="cancelled" />
                </ActionForm>
              )}
            </section>
          )}
          <section>
            <h2 className="title-md mb-2">History</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5">
              {history.map(([label, at]) => (
                <div key={label} className="contents">
                  <dt className="text-ink-soft">{label}</dt>
                  <dd>{formatDate(at)}</dd>
                </div>
              ))}
              {(order.courier || order.tracking_number) && (
                <>
                  <dt className="text-ink-soft">Tracking</dt>
                  <dd className="break-words">
                    {[order.courier, order.tracking_number]
                      .filter(Boolean)
                      .join(", ")}
                  </dd>
                </>
              )}
            </dl>
          </section>
        </aside>
      </div>
    </>
  );
}
