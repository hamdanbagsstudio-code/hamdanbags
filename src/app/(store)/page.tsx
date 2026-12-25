import Image from "next/image";
import Link from "next/link";
import BagHero from "@/components/BagHero";
import Price from "@/components/Price";
import ProductGrid from "@/components/ProductGrid";
import { CATEGORY_INFO, PRODUCTS } from "@/data/products";
import { SITE } from "@/data/site";

const newArrivals = PRODUCTS.filter(
  (p) => p.badge === "New Arrival" || p.badge === "Limited Edition"
).slice(0, 3);
const bestsellers = PRODUCTS.filter((p) => p.badge === "Bestseller").slice(0, 2);
const closeUps = PRODUCTS.filter((p) => p.images?.[1]);

export default function HomePage() {
  return (
    <>
      {/* Main banner */}
      <section className="bg-brand-600 text-white overflow-hidden">
        <div className="wrap py-10 sm:py-14 lg:py-16 grid lg:grid-cols-[1fr_1.15fr] items-center gap-10 lg:gap-14">
          <div>
            <h1 className="title-xl">Your bag, your story</h1>
            <p className="mt-5 text-lg sm:text-xl max-w-md">
              Totes for the office, clutches for the wedding, weekenders for the
              road. Find the one that goes where you go.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn btn-white">
                Shop all bags
              </Link>
              <Link
                href="/about"
                className="btn shadow-[inset_0_0_0_1.5px_#fff]"
              >
                About the studio
              </Link>
            </div>
          </div>
          <BagHero
            src="/images/banner-1.webp"
            alt="A pink and an ivory top-handle bag on a stone table beside pink roses"
          />
        </div>
      </section>

      {/* Shop by category */}
      <section className="section wrap">
        <h2 className="title-lg mb-8 sm:mb-10">Shop by category</h2>
        <ul className="grid grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
          {CATEGORY_INFO.map((c, i) => (
            <li key={c.slug} className={i === 0 ? "max-lg:col-span-2" : ""}>
              <Link href={`/shop/${c.slug}`} className="group block">
                <span
                  className={`relative block bag-shape bg-brand-100 aspect-square ${
                    i === 0 ? "max-lg:aspect-[4/3]" : ""
                  } lg:aspect-[4/5]`}
                >
                  <Image
                    src={c.image}
                    alt=""
                    fill
                    sizes="(max-width: 1024px) 50vw, 20vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </span>
                <span className="block mt-3 font-display text-xl font-medium group-hover:text-brand-700">
                  {c.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* New arrivals */}
      <section className="wrap pb-[clamp(3rem,7vw,6rem)]">
        <div className="mb-8 sm:mb-10 flex flex-wrap items-end justify-between gap-3">
          <h2 className="title-lg">New arrivals</h2>
          <Link href="/shop" className="link py-2">
            See all bags
          </Link>
        </div>
        <ProductGrid products={newArrivals} />
      </section>

      {/* Evening feature */}
      <section className="relative bg-brand-100 lg:min-h-[36rem] lg:flex lg:items-center">
        <div className="relative aspect-[4/3] sm:aspect-[16/9] lg:absolute lg:inset-y-0 lg:right-0 lg:left-[20%] lg:aspect-auto">
          <Image
            src="/images/banner-2.webp"
            alt="A quilted pink crossbody and a satin clutch on cream silk"
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <div className="wrap relative max-lg:px-0">
          <div className="bg-white p-6 sm:p-10 lg:max-w-sm lg:rounded-b-[1.75rem]">
            <h2 className="title-lg">Dressed for the evening</h2>
            <p className="mt-3 text-lg text-ink-soft">
              Satin, quilting and gold-tone clasps for receptions, dinners and
              every wedding on the calendar.
            </p>
            <Link href="/shop/clutches" className="btn mt-6">
              Shop clutches
            </Link>
          </div>
        </div>
      </section>

      {/* Bestsellers */}
      <section className="section wrap">
        <h2 className="title-lg mb-8 sm:mb-10">Bestsellers</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {bestsellers.map((p) => (
            <Link
              key={p.id}
              href={`/product/${p.slug}`}
              className="group bag-shape bg-brand-100 flex flex-col"
            >
              <span className="relative block aspect-[4/3] overflow-hidden">
                <Image
                  src={p.image}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </span>
              <span className="block p-6 sm:p-8">
                <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <span className="font-display text-2xl font-medium group-hover:text-brand-700">
                    {p.name}
                  </span>
                  <Price product={p} />
                </span>
                <span className="block mt-1.5 text-ink-soft">{p.subtitle}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Brand story */}
      <section className="bg-brand-600 text-white">
        <div className="grid lg:grid-cols-2">
          <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[34rem]">
            <Image
              src="/images/hero-bag.webp"
              alt="The Lyra top-handle satchel in pink, in window light"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="px-[clamp(1rem,5vw,5rem)] py-12 lg:py-20 self-center">
            <h2 className="title-lg max-w-md">
              A bag sees more of your life than anyone
            </h2>
            <p className="mt-5 text-lg max-w-lg">
              First jobs, last-minute flights, your best friend&apos;s wedding.
              We choose shapes that hold what you need and still look right in
              the photographs years later.
            </p>
            <Link href="/about" className="btn btn-white mt-8">
              Read our story
            </Link>
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="section wrap">
        <div className="mb-8 sm:mb-10 flex flex-wrap items-end justify-between gap-3">
          <h2 className="title-lg">Up close</h2>
          {SITE.instagram && (
            <a
              href={SITE.instagram}
              target="_blank"
              rel="noreferrer"
              className="link py-2"
            >
              Follow us on Instagram
            </a>
          )}
        </div>
        <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {closeUps.map((p) => (
            <li key={p.id}>
              <Link
                href={`/product/${p.slug}`}
                className="group relative block aspect-square bag-shape bg-brand-100"
              >
                <Image
                  src={p.images![1]}
                  alt={`Close-up of ${p.name}`}
                  fill
                  sizes="(max-width: 768px) 50vw, 17vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
