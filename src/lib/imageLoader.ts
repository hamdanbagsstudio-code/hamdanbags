"use client";

import { photoUrl } from "@/lib/photo";

/** Used by every next/image. The widths it is given are set in next.config.ts. */
export default function imageLoader({
  src,
  width,
}: {
  src: string;
  width: number;
}): string {
  return photoUrl(src, width);
}
