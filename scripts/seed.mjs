// Fills an empty database with the studio's details and wording, plus sample bags, and puts the photos on Cloudinary.
// Does nothing once the database has store details, so it cannot overwrite real data.
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { env, withDb } from "./env.mjs";

const cloud = env("CLOUDINARY_CLOUD_NAME");
const apiKey = env("CLOUDINARY_API_KEY");
const secret = env("CLOUDINARY_API_SECRET");

/** overwrite=false: an earlier upload of the same photo is reused, not stored twice. */
async function upload(name) {
  const params = {
    overwrite: "false",
    public_id: `hamdan/sample/${name}`,
    timestamp: String(Math.floor(Date.now() / 1000)),
  };
  const toSign = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&");
  const form = new FormData();
  for (const [k, v] of Object.entries(params)) form.append(k, v);
  form.append("api_key", apiKey);
  form.append("signature", createHash("sha1").update(toSign + secret).digest("hex"));
  const file = new URL(`../db/sample-images/${name}.webp`, import.meta.url);
  form.append("file", new Blob([await readFile(file)]), `${name}.webp`);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, {
    method: "POST",
    body: form,
  });
  const body = await res.json();
  if (!res.ok) throw new Error(`Cloudinary: ${body.error?.message ?? res.status}`);
  return body.secure_url;
}

const PHOTOS = [
  "client-banner", "client-advert",
  "banner-1", "banner-2", "hero-bag", "hero-bag-detail",
  "tote-blush", "tote-blush-detail", "crossbody-rose", "crossbody-rose-detail",
  "clutch-pearl", "clutch-pearl-detail", "backpack-mauve", "backpack-mauve-detail",
  "weekender-cream", "weekender-cream-detail",
];

const CATEGORIES = [
  ["sling-bags", "Sling bags", "Light, hands-free bags for every day.", "crossbody-rose"],
  ["handbags", "Handbags", "Statement handbags to carry by the handle.", "hero-bag"],
  ["tote-bags", "Tote bags", "Everyday totes with room for everything the day needs.", "tote-blush"],
  ["party-bags", "Party bags", "Glamorous clutches and small bags for evenings out.", "clutch-pearl"],
  ["backpacks", "Backpacks", "Easy to carry, for college, work and travel.", "backpack-mauve"],
  ["wedding-bags", "Wedding bags", "Bags to match your wedding outfits.", "clutch-pearl-detail"],
];

// Sample bags, until the studio sends its own.
const PRODUCTS = [
  {
    slug: "amara-structured-blush-tote", name: "The Amara Structured Tote",
    subtitle: "Signature Calfskin & Rose-Gold Hardware", category: "tote-bags",
    price: 12490, was: 14500, photo: "tote-blush",
    description: "Handcrafted from supple full-grain calfskin in our signature blush pink. Designed with a reinforced flat base, padded 14-inch laptop sleeve, and brushed rose-gold clasps for effortless desk-to-dinner poise.",
    dimensions: "34cm W × 26cm H × 14cm D", material: "Full-grain Italian calfskin, micro-suede lining",
    colors: [["Petal Blush", "#F4C2D2", 8], ["Warm Ivory", "#F3E9DF", 6], ["Dusty Mauve", "#C895A5", 4]],
  },
  {
    slug: "celeste-quilted-crossbody", name: "The Celeste Quilted Crossbody",
    subtitle: "Diamond-Stitched Nappa & Champagne Chain", category: "sling-bags",
    price: 8990, photo: "crossbody-rose",
    description: "Pillow-soft diamond quilting meets a gleaming champagne-gold woven chain strap. Wear it doubled on the shoulder or elongated as a crossbody for hands-free elegance.",
    dimensions: "23cm W × 15cm H × 7.5cm D", material: "Quilted lambskin nappa, champagne-plated brass",
    colors: [["Dusty Rose", "#DDA2B1", 12], ["Petal Blush", "#F4C2D2", 8], ["Espresso", "#3A2B2E", 4]],
  },
  {
    slug: "noelle-sculpted-satin-clutch", name: "The Noelle Evening Clutch",
    subtitle: "Silk-Satin Finish & Sculptural Clasp", category: "party-bags",
    price: 6790, photo: "clutch-pearl",
    description: "Crafted for soirées and milestone celebrations. Features luminous blush silk-satin framed by tonal leather piping and an organic molten-gold clasp.",
    dimensions: "24cm W × 13cm H × 5.5cm D", material: "Duchess silk-satin, calfskin trim, detachable chain",
    colors: [["Pearl Pink", "#F7D9E3", 5], ["Champagne", "#EEDCC8", 4]],
  },
  {
    slug: "sora-pebble-mini-backpack", name: "The Sora Pebble Backpack",
    subtitle: "Lightweight Grained Leather & Zip Front", category: "backpacks",
    price: 9890, was: 11200, photo: "backpack-mauve",
    description: "Refined everyday utility without bulk. Scratch-resistant pebble-grain leather in soft mauve-pink, complete with adjustable padded straps and a quick-access front pocket.",
    dimensions: "25cm W × 30cm H × 12cm D", material: "Pebbled full-grain leather, cotton twill interior",
    colors: [["Soft Mauve", "#CE9FAC", 9], ["Petal Blush", "#F4C2D2", 5]],
  },
  {
    slug: "verona-atelier-weekender", name: "The Verona Weekender Duffle",
    subtitle: "Cabin-Ready Travel Silhouette & Luggage Tag", category: "handbags",
    price: 16990, photo: "weekender-cream",
    description: "Elevate every getaway. Generously proportioned to fit three days of wardrobe essentials while sliding effortlessly into overhead cabins, finished with saddle-tan handles.",
    dimensions: "48cm W × 28cm H × 22cm D", material: "Supple blush-taupe leather, vegetable-tanned handles",
    colors: [["Blush Cream", "#E9D3CA", 4], ["Rosewood", "#B97D8E", 3]],
  },
  {
    slug: "lyra-top-handle-satchel", name: "The Lyra Top-Handle Satchel",
    subtitle: "Architectural Flap & Turn-Lock Closure", category: "handbags",
    price: 11490, photo: "hero-bag",
    description: "Our campaign star. Architectural lines meet soft petal-pink leather and a signature horseshoe turn-lock. Includes a detachable crossbody strap for versatile styling.",
    dimensions: "27cm W × 20cm H × 11cm D", material: "Box calfskin leather, brushed antique brass",
    colors: [["Petal Blush", "#F4C2D2", 6], ["Warm Ivory", "#F3E9DF", 5]],
  },
];

// {email} and {shipping_charges} are filled in from the store details when the page is shown.
// The last value marks wording the studio still has to approve.
const POLICIES = [
  ["shipping", "Shipping", "What delivery costs, how long it takes and how to follow your order.", [
    ["Where we deliver", "We deliver all over India."],
    ["Shipping charges", "{shipping_charges} You see the exact charge before you pay."],
    ["Delivery times", "We dispatch your order in 1 day. Delivery takes 7 days."],
    ["Tracking your order", "When your order leaves us, we send you a tracking number so you can follow it to your door."],
    ["Wrong address or missed delivery", "Email {email} with your order number as soon as you notice. We can change the address only until the order is dispatched."],
  ], false],
  ["returns", "Returns", "We don't take returns, but we exchange damaged or wrong items.", [
    ["No returns", "We don't accept returns on any bag. Please check the size, colour and photos before you order."],
    ["Damaged or wrong item", "If your bag arrives damaged, or isn't the one you ordered, we exchange it. Email {email} with your order number and photos of the bag and the parcel. The customer pays the cost of sending the bag back."],
    ["Cancelling an order", "You can cancel an order only before it is dispatched. We dispatch in 1 day, so email {email} with your order number as soon as you can."],
    ["Refunds", "Refunds take 7 days and go back to the payment method you used at checkout."],
  ], true],
  ["privacy", "Privacy", "What we collect, why we need it and who sees it.", [
    ["What we collect", "To deliver an order we need your name, phone number, email address and delivery address."],
    ["How we use it", "We use your details to process and deliver your order, send you updates about it and answer your questions."],
    ["Who we share it with", "Your delivery details go to the courier that brings your parcel. Payments are handled by our payment provider, so we never see or store your card number."],
    ["What stays on your device", "Your bag and wishlist are saved in your own browser so they are still there when you come back. Clearing your browser data removes them."],
    ["Your choices", "Email {email} to see, correct or delete the details we hold about you."],
  ], true],
  ["terms", "Terms", "The terms that apply when you buy from us.", [
    ["Orders", "Your order is confirmed once payment goes through and we send you a confirmation. If a bag turns out to be unavailable, we tell you and refund you in full."],
    ["Cancellations", "An order can only be cancelled before it is dispatched."],
    ["Prices", "Prices are in Indian rupees. We don't charge GST. Shipping and any discount are shown separately before you pay."],
    ["Colours and photos", "We photograph our bags as accurately as we can. Colours may look slightly different on your screen."],
    ["Using this website", "The photos, logo and text on this website belong to Hamdan Bags Studio. Please ask before you use them."],
  ], true],
];

await withDb(async (db) => {
  const { rows } = await db.query("select 1 from settings");
  if (rows.length) {
    console.log("The database already has data, so nothing was changed.");
    return;
  }

  console.log(`Uploading ${PHOTOS.length} sample photos to Cloudinary...`);
  const urls = await Promise.all(PHOTOS.map(upload));
  const photo = Object.fromEntries(PHOTOS.map((name, i) => [name, urls[i]]));

  const home = {
    hero: {
      welcome: "Welcome to Hamdan Bags Studio",
      title: "A House of Imported Bags",
      countries: "China | Korea | Dubai | Thailand",
      text: "Everyday totes, trendy Korean bags, glamorous Dubai clutches and statement handbags. Explore the world of imported bags from China, Korea, Dubai and Thailand. Your perfect bag awaits!",
      image: photo["client-banner"],
      alt: "A woman in a cream sweater with a rose pink shoulder bag, beside cherry blossom",
    },
    feature: {
      title: "Dressed for the evening",
      text: "Glamorous party bags and clutches for receptions, dinners and every celebration on the calendar.",
      image: photo["banner-2"],
      alt: "A quilted pink sling bag and a satin clutch on cream silk",
      category: "party-bags",
    },
    story: {
      title: "International Bags. Exceptional Style. Endless Choices.",
      text: "Welcome to Hamdan Bags Studio, your ultimate destination for exclusive imported handbags and fashion accessories.\n\nWe bring you a stunning collection of imported bags from China, Korea, Dubai and Thailand, featuring the latest international fashion trends, unique designs and eye-catching styles.\n\nFrom trendy Korean shoulder bags and premium Chinese handbags to glamorous Dubai party clutches and fashionable Thai collections, we bring international bag fashion right to your doorstep.\n\nDiscover a world of beautiful designs, explore the latest trends and find the perfect bag for every occasion.",
      image: photo["hero-bag"],
      alt: "A pink top-handle bag in window light",
    },
  };
  const about = {
    intro: "Your destination for exclusive imported handbags and international fashion trends.",
    story: {
      title: "A House of Imported Bags",
      text: "We take pride in bringing together a beautiful and diverse collection of imported bags from China, Korea, Dubai and Thailand, all under one roof. Our collection is carefully curated for fashion lovers who appreciate unique designs, trendy styles and beautiful craftsmanship.\n\nFrom chic Korean shoulder bags and stylish Chinese handbags to glamorous Dubai party clutches and fashionable Thai collections, we offer a wide variety of bags to complement every personality and occasion.\n\nAt Hamdan Bags Studio, we believe that a handbag is more than just an accessory – it's an expression of your individuality and personal style.\n\nOur aim is to make international bag fashion accessible to everyone by offering exciting collections, attractive choices and a delightful shopping experience.",
      image: photo["hero-bag"],
      alt: "A pink top-handle bag on a stone block, beside dried flowers",
    },
    founder: {
      title: "Our Story",
      text: "Hamdan Bags Studio was founded by Mohammad Tariq Zishaan (Founder & Director) with a vision to bring international handbag fashion closer to customers in India.\n\nBased in Lucknow, Hamdan Bags Studio is a house of imported bags, featuring exclusive collections from China, Korea, Dubai and Thailand.\n\nOur passion lies in bringing together unique designs, fashionable trends and a wide variety of handbags for every occasion. From stylish everyday bags to glamorous party clutches, we believe every bag should reflect your personality and tell your story.\n\nToday, we continue our journey with one simple promise: bringing international bag fashion under one roof.",
    },
    reasons: {
      title: "Why Choose Hamdan Bags Studio?",
      items: [
        "A dedicated house of imported bags.",
        "Collections from China, Korea, Dubai and Thailand.",
        "Trendy handbags, sling bags, tote bags and party clutches.",
        "Fashionable designs for everyday use and special occasions.",
        "Fresh collections inspired by international fashion trends.",
        "A commitment to customer satisfaction.",
      ],
    },
    care: [
      { title: "Leather", text: "Wipe with a soft, dry cloth. Keep it away from rain, perfume and long hours of sun." },
      { title: "Satin", text: "Blot spills straight away and never rub. Leave deeper stains to a specialist cleaner." },
      { title: "Hardware", text: "Polish clasps and chains with a dry cloth. Skip liquid cleaners, which can strip the finish." },
      { title: "Storage", text: "Stuff the bag lightly with tissue so it keeps its shape, and store it in a cloth bag, not plastic." },
    ],
    promise: {
      title: "International Collections. Endless Possibilities.",
      text: "Our promise: bringing the world of imported bags closer to you.",
    },
  };

  await db.query("begin");
  try {
    await db.query(
      `insert into settings (name, tagline, email, phone, address, hours, instagram, facebook,
                             share_image, shipping_fee, free_shipping_from)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      ["Hamdan Bags Studio", "Your Bag, Your Story", "hamdanbags.studio@gmail.com", "+91 9984999909",
        "UGF-16, Lari Heights, Behind Axis Bank\nNakkhas Crossing, Tulsidas Marg\nLucknow 226003",
        "Monday to Sunday, 12 pm to 10 pm",
        "https://www.instagram.com/hamdanbags_studio", "https://www.facebook.com/hamdanbags.studio",
        photo["client-advert"], 150, 2000]
    );
    await db.query("insert into content (key, data) values ('home', $1), ('about', $2)", [home, about]);
    await db.query("insert into promos (code, percent, show_banner) values ('HAMDAN10', 10, true)");

    for (const [i, [slug, title, intro, sections, draft]] of POLICIES.entries()) {
      await db.query(
        "insert into policies (slug, title, intro, sections, position, draft) values ($1, $2, $3, $4, $5, $6)",
        [slug, title, intro, JSON.stringify(sections.map(([heading, text]) => ({ heading, text }))), i, draft]
      );
    }
    for (const [i, [slug, name, blurb, image]] of CATEGORIES.entries()) {
      await db.query(
        "insert into categories (slug, name, blurb, image, position) values ($1, $2, $3, $4, $5)",
        [slug, name, blurb, photo[image], i]
      );
    }
    for (const [i, p] of PRODUCTS.entries()) {
      const { rows: [{ id }] } = await db.query(
        `insert into products (slug, name, subtitle, category_id, price, original_price, badge,
                               description, dimensions, material, images, position)
         values ($1, $2, $3, (select id from categories where slug = $4), $5, $6, $7, $8, $9, $10, $11, $12)
         returning id`,
        [p.slug, p.name, p.subtitle, p.category, p.price, p.was ?? null, "New Arrival",
          p.description, p.dimensions, p.material, [photo[p.photo], photo[`${p.photo}-detail`]], i]
      );
      for (const [j, [name, hex, stock]] of p.colors.entries()) {
        await db.query(
          "insert into product_colors (product_id, name, hex, stock, position) values ($1, $2, $3, $4, $5)",
          [id, name, hex, stock, j]
        );
      }
    }
    await db.query("commit");
  } catch (error) {
    await db.query("rollback");
    throw error;
  }
  console.log("Shop data added.");
});
