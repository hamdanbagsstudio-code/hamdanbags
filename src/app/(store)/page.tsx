import Image from "next/image";
import Link from "next/link";
import Paragraphs from "@/components/Paragraphs";
import Price from "@/components/Price";
import ProductGrid from "@/components/ProductGrid";
import { getStore, summarize } from "@/lib/store";

export default async function HomePage() {
  const { home, categories, products, settings } = await getStore();
  const { hero, feature, story } = home;
  const newArrivals = products
    .filter((p) => p.badge === "New Arrival" || p.badge === "Limited Edition")
    .slice(0, 6);
  const bestsellers = products
    .filter((p) => p.badge === "Bestseller")
    .slice(0, 2);
  const closeUps = products.filter((p) => p.images[1]).slice(0, 6);
  const featured = categories.find((c) => c.slug === feature.category);

  return (
    <>
      {/* Main banner */}
      <section className="bg-brand-300 overflow-hidden">
        <div className="mx-auto max-w-[90rem] grid lg:grid-cols-[1.08fr_1fr] items-center">
          <div className="wrap pt-10 pb-8 sm:pt-14 lg:py-14 lg:pl-4 lg:order-last">
            {hero.welcome && (
              <p className="font-display text-xl sm:text-2xl font-medium mb-3">
                {hero.welcome}
              </p>
            )}
            <h1 className="title-xl">{hero.title}</h1>
            {hero.countries && (
              <p className="mt-4 text-xl sm:text-2xl font-semibold">
                {hero.countries}
              </p>
            )}
            <p className="mt-5 text-lg sm:text-xl leading-normal max-w-lg">
              {hero.text}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn btn-white">
                Shop all bags
              </Link>
              <Link
                href="/about"
                className="btn shadow-[inset_0_0_0_1.5px_var(--color-ink)]"
              >
                About the studio
              </Link>
            </div>
          </div>
          {/* The photo's edge melts into the banner colour on wide screens. */}
          <div className="relative aspect-[955/887] lg:aspect-auto lg:self-stretch lg:min-h-[min(48vw,43rem)] bg-brand-200 lg:bg-transparent lg:mask-r-from-80% lg:mask-r-to-98% 2xl:mask-l-from-88%">
            <Image
              src={hero.image}
              alt={hero.alt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-[70%_0]"
            />
          </div>
        </div>
      </section>

      {/* Shop by category */}
      <section className="section wrap">
        <h2 className="title-lg mb-8 sm:mb-10">Shop by category</h2>
        <ul
          className="grid grid-cols-2 lg:grid-cols-[repeat(var(--columns),1fr)] gap-4 sm:gap-5"
          style={
            {
              "--columns": Math.min(Math.max(categories.length, 3), 6),
            } as React.CSSProperties
          }
        >
          {categories.map((c, i) => (
            <li
              key={c.slug}
              className={
                i === 0 && categories.length % 2 ? "max-lg:col-span-2" : ""
              }
            >
              <Link href={`/shop/${c.slug}`} className="group block">
                <span
                  className={`relative block bag-shape bg-brand-100 aspect-square ${
                    i === 0 && categories.length % 2
                      ? "max-lg:aspect-[4/3]"
                      : ""
                  } lg:aspect-[4/5]`}
                >
                  {c.image && (
                    <Image
                      src={c.image}
                      alt=""
                      fill
                      sizes="(max-width: 1024px) 50vw, 20vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  )}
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
      {newArrivals.length > 0 && (
        <section className="wrap pb-[clamp(3rem,7vw,6rem)]">
          <div className="mb-8 sm:mb-10 flex flex-wrap items-end justify-between gap-3">
            <h2 className="title-lg">New arrivals</h2>
            <Link href="/shop" className="link py-2">
              See all bags
            </Link>
          </div>
          <ProductGrid products={newArrivals.map(summarize)} />
        </section>
      )}

      {/* Evening feature */}
      <section className="relative bg-brand-100 lg:min-h-[36rem] lg:flex lg:items-center">
        <div className="relative aspect-[4/3] sm:aspect-[16/9] lg:absolute lg:inset-y-0 lg:right-0 lg:left-[20%] lg:aspect-auto">
          <Image
            src={feature.image}
            alt={feature.alt}
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <div className="wrap relative max-lg:px-0">
          <div className="bg-white p-6 sm:p-10 lg:max-w-sm lg:rounded-b-[1.75rem]">
            <h2 className="title-lg">{feature.title}</h2>
            <p className="mt-3 text-lg text-ink-soft">{feature.text}</p>
            <Link
              href={featured ? `/shop/${featured.slug}` : "/shop"}
              className="btn mt-6"
            >
              Shop {featured ? featured.name.toLowerCase() : "all bags"}
            </Link>
          </div>
        </div>
      </section>

      {/* Bestsellers */}
      {bestsellers.length > 0 && (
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
                    src={p.images[0]}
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
                  <span className="block mt-1.5 text-ink-soft">
                    {p.subtitle}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Brand story */}
      <section
        className={`bg-brand-200 ${
          bestsellers.length === 0 ? "mt-[clamp(3rem,7vw,6rem)]" : ""
        }`}
      >
        <div className="grid lg:grid-cols-2">
          <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[34rem]">
            <Image
              src={story.image}
              alt={story.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="px-[clamp(1rem,5vw,5rem)] py-12 lg:py-20 self-center">
            <h2 className="title-lg max-w-md">{story.title}</h2>
            <div className="mt-5 space-y-4 text-lg max-w-lg">
              <Paragraphs text={story.text} />
            </div>
            <Link href="/about" className="btn btn-white mt-8">
              Read our story
            </Link>
          </div>
        </div>
      </section>

      {/* Gallery */}
      {closeUps.length > 0 && (
        <section className="section wrap">
          <div className="mb-8 sm:mb-10 flex flex-wrap items-end justify-between gap-3">
            <h2 className="title-lg">Up close</h2>
            {settings.instagram && (
              <a
                href={settings.instagram}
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
                    src={p.images[1]}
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
      )}
    </>
  );
}
