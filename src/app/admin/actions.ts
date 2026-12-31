"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { deletePhotos, isOurPhoto, signUpload } from "@/lib/cloudinary";
import { db } from "@/lib/db";
import { checkPassword } from "@/lib/password";
import { allow, visitorKey } from "@/lib/rateLimit";
import { sign } from "@/lib/secret";
import { endSession, requireAdmin, startSession } from "@/lib/session";
import { refreshStore } from "@/lib/store";
import { BADGES } from "@/lib/types";

export type Result = { ok: string } | { error: string };

/* ---------- Shared pieces ---------- */

const line = (max: number) => z.string().trim().max(max);
const required = (label: string, max: number) =>
  line(max).min(1, `${label} is missing.`);
const rupees = (label: string) =>
  z.coerce
    .number(`${label} must be a number.`)
    .int(`${label} must be in whole rupees.`)
    .min(0, `${label} can't be negative.`)
    .max(10_000_000, `${label} is too high.`);
const emptyToNull = (v: unknown) => (v === "" || v === undefined ? null : v);
const position = z.coerce.number().int().min(0).max(9999);
const id = z.coerce
  .number()
  .int()
  .positive()
  .max(2 ** 31 - 1);
const photo = z
  .string()
  .max(500)
  .refine((url) => url === "" || isOurPhoto(url), "Upload the photo again.");
const requiredPhoto = photo.refine((url) => url !== "", "Add a photo.");

function slugify(name: string) {
  return name
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f'\u2019]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
}

function json(form: FormData, name: string): unknown {
  try {
    return JSON.parse(String(form.get(name)));
  } catch {
    return null;
  }
}

const firstError = (error: z.ZodError): Result => ({
  error: error.issues[0].message,
});

function dbError(error: unknown, messages: Record<string, string>): Result {
  const code = (error as { code?: string }).code ?? "";
  if (messages[code]) return { error: messages[code] };
  console.error("Admin save failed", error);
  return { error: "That couldn't be saved. Please try again." };
}
const DUPLICATE = "23505";
const IN_USE = "23503";
const IN_USE_RESTRICT = "23001";

/** Frees Cloudinary storage, but only for photos nothing else is showing. */
async function dropUnusedPhotos(urls: string[]) {
  if (urls.length === 0) return;
  const sql = db();
  const unused = await sql`
    select u from unnest(${urls}::text[]) u
    where not exists (select 1 from products where u = any(images))
      and not exists (select 1 from categories where image = u)
      and not exists (select 1 from settings where share_image = u)
      and not exists (select 1 from content where strpos(data::text, u) > 0)`;
  await deletePhotos(unused.map((r) => r.u));
}

/* ---------- Signing in ---------- */

export async function signIn(form: FormData): Promise<Result> {
  const parsed = z
    .object({ email: z.email().max(200), password: z.string().min(1).max(200) })
    .safeParse(Object.fromEntries(form));
  const wrong = { error: "The email or password is wrong." };
  if (!parsed.success) return wrong;
  const email = parsed.data.email.toLowerCase();

  if (
    !(await allow(`login:${await visitorKey()}`, 10, 900)) ||
    !(await allow(`login-email:${sign("visitor", email)}`, 30, 3600))
  ) {
    return { error: "Too many tries. Please wait 15 minutes and try again." };
  }

  const sql = db();
  const [admin] =
    await sql`select id, password_hash from admins where email = ${email}`;
  if (!(await checkPassword(parsed.data.password, admin?.password_hash))) {
    return wrong;
  }
  await startSession(admin.id);
  redirect("/admin");
}

export async function signOut() {
  await endSession();
  redirect("/admin/login");
}

/* ---------- Photos ---------- */

export async function getUploadSignature() {
  await requireAdmin();
  return signUpload();
}

/* ---------- Bags ---------- */

const Product = z
  .object({
    name: required("The name", 120),
    subtitle: line(160),
    categoryId: z.coerce
      .number("Choose a category.")
      .int()
      .positive("Choose a category."),
    price: rupees("The price").min(1, "The price is missing."),
    originalPrice: z.preprocess(
      emptyToNull,
      rupees("The old price").nullable(),
    ),
    badge: z.preprocess(emptyToNull, z.enum(BADGES).nullable()),
    description: line(3000),
    dimensions: line(200),
    material: line(200),
    position,
    active: z.boolean(),
    images: z
      .array(requiredPhoto)
      .min(1, "Add at least one photo.")
      .max(8, "Use up to 8 photos."),
    colors: z
      .array(
        z.object({
          name: required("A colour name", 60),
          hex: z.string().regex(/^#[0-9a-f]{6}$/i, "Pick a colour."),
          stock: z.coerce
            .number("Stock must be a number.")
            .int("Stock must be a whole number.")
            .min(0, "Stock can't be negative.")
            .max(100_000, "Stock is too high."),
        }),
      )
      .min(1, "Add at least one colour.")
      .max(20, "Use up to 20 colours."),
  })
  .refine((p) => p.originalPrice === null || p.originalPrice > p.price, {
    message: "The old price must be higher than the price.",
  })
  .refine(
    (p) => new Set(p.colors.map((c) => c.name)).size === p.colors.length,
    { message: "Two colours have the same name." },
  );

export async function saveProduct(form: FormData): Promise<Result> {
  await requireAdmin();
  const parsed = Product.safeParse({
    ...Object.fromEntries(form),
    active: form.get("active") === "on",
    images: json(form, "images"),
    colors: json(form, "colors"),
  });
  if (!parsed.success) return firstError(parsed.error);
  const productId = z
    .preprocess(emptyToNull, id.nullable())
    .safeParse(form.get("id"));
  const version = z
    .preprocess(emptyToNull, z.string().max(60).nullable())
    .safeParse(form.get("version"));
  if (!productId.success || !version.success)
    return { error: "Reload the page and try again." };

  const slug = slugify(parsed.data.name);
  if (!slug)
    return { error: "Use some English letters or numbers in the name." };

  const sql = db();
  try {
    const [before] = productId.data
      ? await sql`select images from products where id = ${productId.data}`
      : [];
    const [saved] = await sql`
      select save_product(${productId.data}::int, ${version.data}::text,
                          ${JSON.stringify({ ...parsed.data, slug })}::jsonb) as id`;
    if (!saved.id) {
      return {
        error:
          "This bag changed since you opened it, for example because of a new order. Reload the page and make your change again.",
      };
    }
    refreshStore();
    const kept = new Set(parsed.data.images);
    await dropUnusedPhotos(
      ((before?.images as string[]) ?? []).filter((url) => !kept.has(url)),
    );
  } catch (error) {
    return dbError(error, {
      [DUPLICATE]: "Another bag already has this name.",
      [IN_USE]: "Choose a category.",
    });
  }
  redirect("/admin/products");
}

export async function deleteProduct(form: FormData): Promise<Result> {
  await requireAdmin();
  const parsed = id.safeParse(form.get("id"));
  if (!parsed.success) return { error: "Reload the page and try again." };
  const sql = db();
  const [gone] =
    await sql`delete from products where id = ${parsed.data} returning images`;
  refreshStore();
  await dropUnusedPhotos((gone?.images as string[]) ?? []);
  redirect("/admin/products");
}

/* ---------- Categories ---------- */

export async function saveCategory(form: FormData): Promise<Result> {
  await requireAdmin();
  const parsed = z
    .object({
      id: z.preprocess(emptyToNull, id.nullable()),
      name: required("The name", 60),
      blurb: line(200),
      image: photo,
      position,
    })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return firstError(parsed.error);
  const c = parsed.data;
  const slug = slugify(c.name);
  if (!slug)
    return { error: "Use some English letters or numbers in the name." };

  const sql = db();
  try {
    if (c.id) {
      const [before] =
        await sql`select image from categories where id = ${c.id}`;
      await sql`update categories set name = ${c.name}, blurb = ${c.blurb},
                  image = ${c.image}, position = ${c.position} where id = ${c.id}`;
      if (before?.image && before.image !== c.image) {
        await dropUnusedPhotos([before.image]);
      }
    } else {
      await sql`insert into categories (slug, name, blurb, image, position)
                values (${slug}, ${c.name}, ${c.blurb}, ${c.image}, ${c.position})`;
    }
  } catch (error) {
    return dbError(error, {
      [DUPLICATE]: "Another category already has this name.",
    });
  }
  refreshStore();
  return { ok: "Category saved." };
}

export async function deleteCategory(form: FormData): Promise<Result> {
  await requireAdmin();
  const parsed = id.safeParse(form.get("id"));
  if (!parsed.success) return { error: "Reload the page and try again." };
  const inUse =
    "This category still has bags in it. Move them to another category first.";
  const sql = db();
  try {
    const [gone] =
      await sql`delete from categories where id = ${parsed.data} returning image`;
    if (gone?.image) await dropUnusedPhotos([gone.image]);
  } catch (error) {
    return dbError(error, { [IN_USE]: inUse, [IN_USE_RESTRICT]: inUse });
  }
  refreshStore();
  return { ok: "Category deleted." };
}

/* ---------- Orders ---------- */

export async function updateOrder(form: FormData): Promise<Result> {
  await requireAdmin();
  const parsed = z
    .object({
      id: z.uuid(),
      status: z.enum(["paid", "shipped", "delivered", "cancelled"]),
      courier: line(80).default(""),
      tracking: line(80).default(""),
    })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Reload the page and try again." };
  const o = parsed.data;

  const sql = db();
  const [{ problem }] = await sql`
    select set_order_status(${o.id}, ${o.status}, ${o.courier}, ${o.tracking}) as problem`;
  if (problem === "stock") {
    return {
      error:
        "There isn't enough stock left for this order. Add stock or cancel the order.",
    };
  }
  if (problem)
    return { error: "This order has already moved on. Reload the page." };
  // Only these two change stock, so only these rebuild the shop pages.
  if (o.status === "paid" || o.status === "cancelled") refreshStore();
  return { ok: "Order updated." };
}

/* ---------- Store settings ---------- */

export async function saveSettings(form: FormData): Promise<Result> {
  await requireAdmin();
  const parsed = z
    .object({
      name: required("The store name", 80),
      tagline: line(120),
      email: z.email("Enter a valid email.").max(200),
      phone: line(20).regex(/^[+\d\s-]*$/, "Enter a valid phone number."),
      address: line(400),
      hours: line(120),
      instagram: line(200).regex(
        /^(https:\/\/(www\.)?instagram\.com\/[\w.]+\/?)?$/,
        "Use the full Instagram link, such as https://instagram.com/yourname",
      ),
      facebook: line(200).regex(
        /^(https:\/\/(www\.)?facebook\.com\/[\w.?=/-]+)?$/,
        "Use the full Facebook link, such as https://facebook.com/yourpage",
      ),
      shareImage: photo,
      shippingFee: rupees("The shipping charge"),
      freeShippingFrom: z.preprocess(
        emptyToNull,
        rupees("The free shipping amount")
          .min(1, "Leave free shipping empty to turn it off.")
          .nullable(),
      ),
    })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return firstError(parsed.error);
  const s = parsed.data;
  const sql = db();
  await sql`update settings set name = ${s.name}, tagline = ${s.tagline}, email = ${s.email},
      phone = ${s.phone}, address = ${s.address}, hours = ${s.hours},
      instagram = ${s.instagram}, facebook = ${s.facebook}, share_image = ${s.shareImage}, shipping_fee = ${s.shippingFee},
      free_shipping_from = ${s.freeShippingFrom}, updated_at = now()`;
  refreshStore();
  return { ok: "Store details saved." };
}

export async function savePromo(form: FormData): Promise<Result> {
  await requireAdmin();
  const parsed = z
    .object({
      code: line(40)
        .toUpperCase()
        .regex(
          /^[A-Z0-9]{3,}$/,
          "Use at least 3 letters or numbers, with no spaces.",
        ),
      percent: z.coerce
        .number("Enter a percentage.")
        .int("Use a whole percentage.")
        .min(1, "Use 1% to 90%.")
        .max(90, "Use 1% to 90%."),
      minOrder: rupees("The minimum order"),
      endsOn: z.preprocess(
        emptyToNull,
        z.iso.date("Enter a valid date.").nullable(),
      ),
    })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return firstError(parsed.error);
  const p = parsed.data;
  // The code works until midnight in India at the end of the chosen day.
  const endsAt = p.endsOn && `${p.endsOn}T23:59:59+05:30`;
  const banner = form.get("showBanner") === "on";
  const sql = db();
  await sql.transaction([
    // Only one code fits in the bar at the top.
    sql`update promos set show_banner = false where ${banner}::boolean`,
    sql`insert into promos (code, percent, min_order, ends_at, active, show_banner)
        values (${p.code}, ${p.percent}, ${p.minOrder}, ${endsAt},
                ${form.get("active") === "on"}, ${banner})
        on conflict (code) do update set percent = excluded.percent,
          min_order = excluded.min_order, ends_at = excluded.ends_at,
          active = excluded.active, show_banner = excluded.show_banner`,
  ]);
  refreshStore();
  return { ok: `${p.code} saved.` };
}

export async function deletePromo(form: FormData): Promise<Result> {
  await requireAdmin();
  const code = String(form.get("code")).slice(0, 40);
  const sql = db();
  await sql`delete from promos where code = ${code}`;
  refreshStore();
  return { ok: `${code} deleted.` };
}

async function saveContent(key: "home" | "about", data: object) {
  const sql = db();
  const [before] = await sql`select data from content where key = ${key}`;
  await sql`insert into content (key, data) values (${key}, ${JSON.stringify(data)}::jsonb)
            on conflict (key) do update set data = excluded.data, updated_at = now()`;
  refreshStore();
  const photos = (text: string) =>
    text.match(/https:\/\/res\.cloudinary\.com\/[^"]+/g) ?? [];
  const kept = new Set(photos(JSON.stringify(data)));
  await dropUnusedPhotos(
    photos(JSON.stringify(before?.data ?? "")).filter((url) => !kept.has(url)),
  );
}

/** Reads fields named like "hero.title" into { title, text, image, alt }. */
function block(form: FormData, prefix: string) {
  return Object.fromEntries(
    ["title", "text", "image", "alt", "category", "welcome", "countries"].map(
      (k) => [k, form.get(`${prefix}.${k}`) ?? undefined],
    ),
  );
}

const Block = z.object({
  title: required("A heading", 120),
  text: required("Some text", 2000),
  image: requiredPhoto,
  alt: line(200),
});

const Words = z.object({
  title: required("A heading", 120),
  text: required("Some text", 3000),
});

export async function saveHome(form: FormData): Promise<Result> {
  await requireAdmin();
  const parsed = z
    .object({
      hero: Block.extend({ welcome: line(80), countries: line(120) }),
      feature: Block.extend({ category: line(80) }),
      story: Block,
    })
    .safeParse({
      hero: block(form, "hero"),
      feature: block(form, "feature"),
      story: block(form, "story"),
    });
  if (!parsed.success) return firstError(parsed.error);
  await saveContent("home", parsed.data);
  return { ok: "Homepage saved." };
}

export async function saveAbout(form: FormData): Promise<Result> {
  await requireAdmin();
  const parsed = z
    .object({
      intro: required("The introduction", 300),
      story: Block,
      founder: Words,
      reasons: z.object({
        title: required("A heading", 120),
        items: z.array(line(200)).min(1, "Add at least one reason."),
      }),
      promise: Words,
      care: z.array(
        z.object({
          title: required("A heading", 80),
          text: required("Some text", 500),
        }),
      ),
    })
    .safeParse({
      intro: form.get("intro"),
      story: block(form, "story"),
      founder: block(form, "founder"),
      reasons: {
        title: form.get("reasons.title"),
        items: String(form.get("reasons.items"))
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
      },
      promise: block(form, "promise"),
      care: [0, 1, 2, 3].map((i) => block(form, `care${i}`)),
    });
  if (!parsed.success) return firstError(parsed.error);
  await saveContent("about", parsed.data);
  return { ok: "About page saved." };
}

export async function savePolicy(form: FormData): Promise<Result> {
  await requireAdmin();
  const parsed = z
    .object({
      slug: line(80),
      title: required("The title", 80),
      intro: line(300),
      body: required("The wording", 20_000),
    })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return firstError(parsed.error);
  // Each line starting with # is a heading, and the text under it belongs to it.
  const sections = parsed.data.body
    .replace(/\r\n/g, "\n")
    .split(/^#+[ \t]*/m)
    .filter((part) => part.trim())
    .map((part) => {
      const [heading, ...rest] = part.split("\n");
      return { heading: heading.trim(), text: rest.join("\n").trim() };
    });
  if (
    !parsed.data.body.trim().startsWith("#") ||
    sections.some((s) => !s.heading || !s.text)
  ) {
    return {
      error:
        "Start each section with a line like “# Heading”, then write its text below.",
    };
  }
  const sql = db();
  await sql`update policies set title = ${parsed.data.title}, intro = ${parsed.data.intro},
              draft = ${form.get("draft") === "on"}, sections = ${JSON.stringify(sections)}::jsonb
            where slug = ${parsed.data.slug}`;
  refreshStore();
  return { ok: `${parsed.data.title} saved.` };
}
