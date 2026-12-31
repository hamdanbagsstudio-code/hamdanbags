export interface ColorOption {
  name: string;
  hex: string;
  stock: number;
}

export interface BagProduct {
  id: number;
  slug: string;
  name: string;
  subtitle: string;
  /** Category name, for example "Totes". */
  category: string;
  categorySlug: string;
  price: number;
  originalPrice: number | null;
  badge: Badge | null;
  /** Cloudinary URLs, main photo first. */
  images: string[];
  description: string;
  dimensions: string;
  material: string;
  colors: ColorOption[];
  inStock: boolean;
}

export const BADGES = ["Bestseller", "New Arrival", "Limited Edition"] as const;
export type Badge = (typeof BADGES)[number];

export interface Category {
  id: number;
  slug: string;
  name: string;
  blurb: string;
  image: string;
}

export interface Settings {
  name: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  hours: string;
  instagram: string;
  facebook: string;
  /** Shown when a link to the shop is shared. */
  shareImage: string;
  shippingFee: number;
  /** null: no free shipping. */
  freeShippingFrom: number | null;
}

export interface Promo {
  code: string;
  percent: number;
  minOrder: number;
  /** ISO date, or null if it never ends. */
  endsAt: string | null;
}

export interface Block {
  title: string;
  text: string;
  image: string;
  alt: string;
}

export interface HomeContent {
  hero: Block & { welcome: string; countries: string };
  feature: Block & { category: string };
  story: Block;
}

export interface AboutContent {
  intro: string;
  story: Block;
  founder: { title: string; text: string };
  reasons: { title: string; items: string[] };
  care: { title: string; text: string }[];
  promise: { title: string; text: string };
}

export interface Policy {
  slug: string;
  title: string;
  intro: string;
  /** Shows a "draft wording" note until the studio signs off the text. */
  draft: boolean;
  sections: { heading: string; text: string }[];
}

export type OrderStatus =
  "pending" | "paid" | "shipped" | "delivered" | "cancelled";

/** What cards, the bag and the wishlist need: the long texts stay behind. */
export type ProductSummary = Omit<
  BagProduct,
  "description" | "dimensions" | "material"
>;

/** What the server sends back once an order is saved. */
export interface PlacedOrder {
  number: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
}
