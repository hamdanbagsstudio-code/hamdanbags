export type BagCategory =
  | "All"
  | "Totes"
  | "Crossbody"
  | "Clutches"
  | "Backpacks"
  | "Weekenders";

export interface ColorOption {
  name: string;
  hex: string;
}

export interface BagProduct {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: Exclude<BagCategory, "All">;
  price: number;
  originalPrice?: number;
  badge?: "Bestseller" | "New Arrival" | "Limited Edition";
  rating?: number;
  reviewCount?: number;
  image: string;
  /** Gallery photos for the product page, main photo first. */
  images?: string[];
  description: string;
  dimensions: string;
  material: string;
  colors: ColorOption[];
  inStock: boolean;
  stockCount: number;
}

export const CATEGORIES: BagCategory[] = [
  "All",
  "Totes",
  "Crossbody",
  "Clutches",
  "Backpacks",
  "Weekenders",
];

export const PRODUCTS: BagProduct[] = [
  {
    id: "hb-001",
    slug: "amara-structured-blush-tote",
    name: "The Amara Structured Tote",
    subtitle: "Signature Calfskin & Rose-Gold Hardware",
    category: "Totes",
    price: 12490,
    originalPrice: 14500,
    badge: "Bestseller",
    image: "/images/tote-blush.webp",
    images: ["/images/tote-blush.webp", "/images/tote-blush-detail.webp"],
    description:
      "Handcrafted from supple full-grain calfskin in our signature blush pink. Designed with a reinforced flat base, padded 14-inch laptop sleeve, and brushed rose-gold clasps for effortless desk-to-dinner poise.",
    dimensions: "34cm W × 26cm H × 14cm D",
    material: "Full-grain Italian calfskin, micro-suede lining",
    colors: [
      { name: "Petal Blush", hex: "#F4C2D2" },
      { name: "Warm Ivory", hex: "#F3E9DF" },
      { name: "Dusty Mauve", hex: "#C895A5" },
    ],
    inStock: true,
    stockCount: 18,
  },
  {
    id: "hb-002",
    slug: "celeste-quilted-crossbody",
    name: "The Celeste Quilted Crossbody",
    subtitle: "Diamond-Stitched Nappa & Champagne Chain",
    category: "Crossbody",
    price: 8990,
    badge: "New Arrival",
    image: "/images/crossbody-rose.webp",
    images: ["/images/crossbody-rose.webp", "/images/crossbody-rose-detail.webp"],
    description:
      "Pillow-soft diamond quilting meets a gleaming champagne-gold woven chain strap. Wear it doubled on the shoulder or elongated as a crossbody for hands-free elegance.",
    dimensions: "23cm W × 15cm H × 7.5cm D",
    material: "Quilted lambskin nappa, champagne-plated brass",
    colors: [
      { name: "Dusty Rose", hex: "#DDA2B1" },
      { name: "Petal Blush", hex: "#F4C2D2" },
      { name: "Espresso", hex: "#3A2B2E" },
    ],
    inStock: true,
    stockCount: 24,
  },
  {
    id: "hb-003",
    slug: "noelle-sculpted-satin-clutch",
    name: "The Noelle Evening Clutch",
    subtitle: "Silk-Satin Finish & Sculptural Clasp",
    category: "Clutches",
    price: 6790,
    badge: "Limited Edition",
    image: "/images/clutch-pearl.webp",
    images: ["/images/clutch-pearl.webp", "/images/clutch-pearl-detail.webp"],
    description:
      "Crafted for soirées and milestone celebrations. Features luminous blush silk-satin framed by tonal leather piping and an organic molten-gold clasp.",
    dimensions: "24cm W × 13cm H × 5.5cm D",
    material: "Duchess silk-satin, calfskin trim, detachable chain",
    colors: [
      { name: "Pearl Pink", hex: "#F7D9E3" },
      { name: "Champagne", hex: "#EEDCC8" },
    ],
    inStock: true,
    stockCount: 9,
  },
  {
    id: "hb-004",
    slug: "sora-pebble-mini-backpack",
    name: "The Sora Pebble Backpack",
    subtitle: "Lightweight Grained Leather & Zip Front",
    category: "Backpacks",
    price: 9890,
    originalPrice: 11200,
    image: "/images/backpack-mauve.webp",
    images: ["/images/backpack-mauve.webp", "/images/backpack-mauve-detail.webp"],
    description:
      "Refined everyday utility without bulk. Scratch-resistant pebble-grain leather in soft mauve-pink, complete with adjustable padded straps and a quick-access front pocket.",
    dimensions: "25cm W × 30cm H × 12cm D",
    material: "Pebbled full-grain leather, cotton twill interior",
    colors: [
      { name: "Soft Mauve", hex: "#CE9FAC" },
      { name: "Petal Blush", hex: "#F4C2D2" },
    ],
    inStock: true,
    stockCount: 14,
  },
  {
    id: "hb-005",
    slug: "verona-atelier-weekender",
    name: "The Verona Weekender Duffle",
    subtitle: "Cabin-Ready Travel Silhouette & Luggage Tag",
    category: "Weekenders",
    price: 16990,
    badge: "Bestseller",
    image: "/images/weekender-cream.webp",
    images: ["/images/weekender-cream.webp", "/images/weekender-cream-detail.webp"],
    description:
      "Elevate every getaway. Generously proportioned to fit three days of wardrobe essentials while sliding effortlessly into overhead cabins, finished with saddle-tan handles.",
    dimensions: "48cm W × 28cm H × 22cm D",
    material: "Supple blush-taupe leather, vegetable-tanned handles",
    colors: [
      { name: "Blush Cream", hex: "#E9D3CA" },
      { name: "Rosewood", hex: "#B97D8E" },
    ],
    inStock: true,
    stockCount: 7,
  },
  {
    id: "hb-006",
    slug: "lyra-top-handle-satchel",
    name: "The Lyra Top-Handle Satchel",
    subtitle: "Architectural Flap & Turn-Lock Closure",
    category: "Crossbody",
    price: 11490,
    badge: "New Arrival",
    image: "/images/hero-bag.webp",
    images: ["/images/hero-bag.webp", "/images/hero-bag-detail.webp"],
    description:
      "Our campaign star. Architectural lines meet soft petal-pink leather and a signature horseshoe turn-lock. Includes a detachable crossbody strap for versatile styling.",
    dimensions: "27cm W × 20cm H × 11cm D",
    material: "Box calfskin leather, brushed antique brass",
    colors: [
      { name: "Petal Blush", hex: "#F4C2D2" },
      { name: "Warm Ivory", hex: "#F3E9DF" },
    ],
    inStock: true,
    stockCount: 11,
  },
];

export interface CategoryInfo {
  slug: string;
  name: BagProduct["category"];
  blurb: string;
  image: string;
}

export const CATEGORY_INFO: CategoryInfo[] = [
  {
    slug: "totes",
    name: "Totes",
    blurb: "Room for a laptop, a planner and everything else the day needs.",
    image: "/images/tote-blush.webp",
  },
  {
    slug: "crossbody",
    name: "Crossbody",
    blurb: "Hands-free bags that go from errands to dinner.",
    image: "/images/crossbody-rose.webp",
  },
  {
    slug: "clutches",
    name: "Clutches",
    blurb: "Small, polished bags for weddings, receptions and evenings out.",
    image: "/images/clutch-pearl.webp",
  },
  {
    slug: "backpacks",
    name: "Backpacks",
    blurb: "Light on the shoulders, with pockets where you want them.",
    image: "/images/backpack-mauve.webp",
  },
  {
    slug: "weekenders",
    name: "Weekenders",
    blurb: "Roomy travel bags for a few days away.",
    image: "/images/weekender-cream.webp",
  },
];

export function getProduct(slug: string): BagProduct | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getCategory(slug: string): CategoryInfo | undefined {
  return CATEGORY_INFO.find((c) => c.slug === slug);
}

export function categoryHref(name: BagProduct["category"]): string {
  return `/shop/${name.toLowerCase()}`;
}

/** Same category first, then the rest of the range. */
export function similarProducts(product: BagProduct, count = 3): BagProduct[] {
  const others = PRODUCTS.filter((p) => p.id !== product.id);
  return [
    ...others.filter((p) => p.category === product.category),
    ...others.filter((p) => p.category !== product.category),
  ].slice(0, count);
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
