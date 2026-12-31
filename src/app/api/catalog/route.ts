import { getStore, summarize } from "@/lib/store";

// Built once and served as a static file until the shop data changes.
export const dynamic = "force-static";

/** Current bags, used to rebuild a saved bag or wishlist in the browser. */
export async function GET() {
  const { products } = await getStore();
  return Response.json(products.map(summarize));
}
