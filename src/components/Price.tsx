import React from "react";
import { formatINR } from "@/lib/format";
import type { BagProduct } from "@/lib/types";

export default function Price({
  product,
}: {
  product: Pick<BagProduct, "price" | "originalPrice">;
}) {
  return (
    <span className="whitespace-nowrap">
      <span className="font-semibold">{formatINR(product.price)}</span>
      {product.originalPrice && (
        <s className="ml-2 text-ink-soft font-normal">
          <span className="sr-only">Was </span>
          {formatINR(product.originalPrice)}
        </s>
      )}
    </span>
  );
}
