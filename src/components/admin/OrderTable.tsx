import React from "react";
import Link from "next/link";
import { formatDate, formatINR } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Unpaid",
  paid: "Paid, to send",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export function StatusTag({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-block px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap ${
        status === "paid"
          ? "bg-brand-300"
          : status === "cancelled"
            ? "bg-[#f1ebee] text-ink-soft"
            : "bg-brand-100"
      }`}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

export interface OrderRow {
  id: string;
  number: string;
  name: string;
  status: OrderStatus;
  total: number;
  created_at: string;
}

export default function OrderTable({ orders }: { orders: OrderRow[] }) {
  if (orders.length === 0) {
    return <p className="text-ink-soft">No orders here yet.</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead className="text-sm text-ink-soft">
          <tr>
            {["Order", "Customer", "Placed", "Status"].map((h) => (
              <th key={h} scope="col" className="py-2 pr-4 font-medium">
                {h}
              </th>
            ))}
            <th scope="col" className="py-2 font-medium text-right">
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-t border-brand-200">
              <td className="py-3 pr-4">
                <Link
                  href={`/admin/orders/${o.id}`}
                  prefetch={false}
                  className="link whitespace-nowrap"
                >
                  {o.number}
                </Link>
              </td>
              <td className="py-3 pr-4">{o.name}</td>
              <td className="py-3 pr-4 whitespace-nowrap">
                {formatDate(o.created_at)}
              </td>
              <td className="py-3 pr-4">
                <StatusTag status={o.status} />
              </td>
              <td className="py-3 text-right font-semibold">
                {formatINR(o.total)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
