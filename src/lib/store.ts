import "server-only";
import { createHash } from "node:crypto";
import { revalidateTag, unstable_cache } from "next/cache";
import { cache } from "react";
import { db } from "@/lib/db";
import type {
  AboutContent,
  BagProduct,
  Category,
  HomeContent,
  Policy,
  ProductSummary,
  Promo,
  Settings,
} from "@/lib/types";

const TAG = "store";

export interface Store {
  settings: Settings;
  categories: Category[];
  products: BagProduct[];
  home: HomeContent;
  about: AboutContent;
  policies: Policy[];
  promos: (Promo & { showBanner: boolean })[];
}

/** Everything the shop shows, in one trip to the database. */
async function loadStore(): Promise<Store> {
  const sql = db();
  const [settings, categories, products, content, policies, promos] =
    await sql.transaction(
      [
        sql`select name, tagline, email, phone, address, hours, instagram, facebook,
                   share_image as "shareImage",
                   shipping_fee as "shippingFee",
                   free_shipping_from as "freeShippingFrom"
            from settings`,
        sql`select id, slug, name, blurb, image from categories order by position, id`,
        sql`select p.id, p.slug, p.name, p.subtitle, p.price,
                   p.original_price as "originalPrice", p.badge, p.images,
                   p.description, p.dimensions, p.material,
                   k.name as category, k.slug as "categorySlug",
                   coalesce(sum(c.stock), 0) > 0 as "inStock",
                   jsonb_agg(jsonb_build_object('name', c.name, 'hex', c.hex, 'stock', c.stock)
                             order by c.position) as colors
            from products p
            join categories k on k.id = p.category_id
            join product_colors c on c.product_id = p.id
            where p.active and cardinality(p.images) > 0
            group by p.id, k.id
            order by p.position, p.id desc`,
        sql`select key, data from content`,
        sql`select slug, title, intro, draft, sections from policies order by position, slug`,
        sql`select code, percent, min_order as "minOrder",
                   to_json(ends_at) as "endsAt", show_banner as "showBanner"
            from promos
            where active and (ends_at is null or ends_at > now())`,
      ],
      { readOnly: true },
    );

  if (!settings[0]) {
    throw new Error("The database is empty. Run: npm run db:seed");
  }
  const page = (key: string) => content.find((c) => c.key === key)?.data;
  return {
    settings: settings[0] as Settings,
    categories: categories as Category[],
    products: products as BagProduct[],
    home: page("home"),
    about: page("about"),
    policies: policies as Policy[],
    promos: promos as Store["promos"],
  };
}

/**
 * Kept until something is saved in the admin panel or an order changes stock,
 * so visits to the shop do not touch the database at all.
 */
export const getStore = cache((): Promise<Store> => {
  // Part of the key, so a different database never shows this one's data.
  const source = createHash("sha256")
    .update(process.env.NEON_DATABASE_URL ?? "")
    .digest("hex")
    .slice(0, 12);
  return unstable_cache(loadStore, ["store-v2", source], {
    tags: [TAG],
    revalidate: false,
  })();
});

/** Call after any change the shop should show. */
export function refreshStore() {
  revalidateTag(TAG);
}

/** Same category first, then the rest of the range. */
export function similarProducts(
  products: BagProduct[],
  product: BagProduct,
  count = 3,
): BagProduct[] {
  const others = products.filter((p) => p.id !== product.id);
  return [
    ...others.filter((p) => p.categorySlug === product.categorySlug),
    ...others.filter((p) => p.categorySlug !== product.categorySlug),
  ].slice(0, count);
}

export function findPromo(store: Store, code: string): Promo | null {
  const promo = store.promos.find((p) => p.code === code.trim().toUpperCase());
  if (!promo || (promo.endsAt && new Date(promo.endsAt) <= new Date())) {
    return null;
  }
  const { showBanner: _, ...rest } = promo;
  return rest;
}

export function summarize(product: BagProduct): ProductSummary {
  const { description: _d, dimensions: _s, material: _m, ...rest } = product;
  return rest;
}
