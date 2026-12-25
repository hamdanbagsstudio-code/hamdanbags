import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "About us",
  description:
    "What Hamdan Bags Studio looks for in a bag, how to choose yours and how to look after it.",
};

const OCCASIONS = [
  {
    title: "For work",
    text: "Look for a flat base that stands on its own, a padded sleeve and handles long enough for a shoulder.",
    href: "/shop/totes",
    link: "Shop totes",
    image: "/images/tote-blush-detail.webp",
  },
  {
    title: "For evenings",
    text: "Phone, keys, lipstick, cards. A clutch with a detachable chain leaves your hands free for the buffet.",
    href: "/shop/clutches",
    link: "Shop clutches",
    image: "/images/clutch-pearl-detail.webp",
  },
  {
    title: "For travel",
    text: "A soft weekender fits where a hard case won't. Check for a wide zip and a shoulder strap.",
    href: "/shop/weekenders",
    link: "Shop weekenders",
    image: "/images/weekender-cream-detail.webp",
  },
];

const CARE = [
  ["Leather", "Wipe with a soft, dry cloth. Keep it away from rain, perfume and long hours of sun."],
  ["Satin", "Blot spills straight away and never rub. Leave deeper stains to a specialist cleaner."],
  ["Hardware", "Polish clasps and chains with a dry cloth. Skip liquid cleaners, which can strip the finish."],
  ["Storage", "Stuff the bag lightly with tissue so it keeps its shape, and store it in a cloth bag, not plastic."],
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="About us"
        intro="Hamdan Bags Studio is for people who want one good bag for each part of life."
      />

      <section className="section wrap grid lg:grid-cols-[1.2fr_1fr] gap-10 lg:gap-16 items-center">
        <div className="relative aspect-[4/3] bag-shape bg-brand-100">
          <Image
            src="/images/hero-bag.webp"
            alt="A pink top-handle satchel on a stone block, beside dried flowers"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 55vw"
            className="object-cover"
          />
        </div>
        <div>
          <h2 className="title-lg">Your bag, your story</h2>
          <div className="mt-5 space-y-4 text-lg text-ink-soft">
            <p>
              We start with how a bag will be used. What goes in it, how far it
              gets carried, where it sits when you get there. The colour and the
              clasp come after that.
            </p>
            <p>
              That is why the collection is small. Each shape has a job, from a
              tote that takes a laptop to a clutch that takes almost nothing.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-brand-600 text-white">
        <div className="wrap section">
          <h2 className="title-lg mb-8 sm:mb-10">How to choose yours</h2>
          <div className="grid md:grid-cols-3 gap-8 md:gap-6 lg:gap-10">
            {OCCASIONS.map((o) => (
              <div key={o.title}>
                <div className="relative aspect-[4/3] bag-shape bg-brand-700">
                  <Image
                    src={o.image}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <h3 className="title-md mt-5">{o.title}</h3>
                <p className="mt-2">{o.text}</p>
                <Link
                  href={o.href}
                  className="inline-block mt-3 py-1 font-semibold underline underline-offset-4 hover:no-underline"
                >
                  {o.link}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section wrap grid lg:grid-cols-[1fr_1.6fr] gap-6 lg:gap-16">
        <h2 className="title-lg">Looking after your bag</h2>
        <dl className="border-t border-brand-200">
          {CARE.map(([term, text]) => (
            <div
              key={term}
              className="grid sm:grid-cols-[8rem_1fr] gap-x-6 gap-y-1 py-5 border-b border-brand-200"
            >
              <dt className="font-display text-lg font-medium">{term}</dt>
              <dd className="text-ink-soft">{text}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
