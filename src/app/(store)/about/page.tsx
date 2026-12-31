import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Paragraphs from "@/components/Paragraphs";
import { getStore } from "@/lib/store";

export async function generateMetadata(): Promise<Metadata> {
  return { title: "About us", description: (await getStore()).about.intro };
}

export default async function AboutPage() {
  const { about } = await getStore();
  const { story, founder, reasons, care, promise } = about;

  return (
    <>
      <PageHeader title="About us" intro={about.intro} />

      <section className="section wrap grid lg:grid-cols-[1.2fr_1fr] gap-10 lg:gap-16 items-center">
        <div className="relative aspect-[4/3] bag-shape bg-brand-100">
          <Image
            src={story.image}
            alt={story.alt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 55vw"
            className="object-cover"
          />
        </div>
        <div>
          <h2 className="title-lg">{story.title}</h2>
          <div className="mt-5 space-y-4 text-lg text-ink-soft">
            <Paragraphs text={story.text} />
          </div>
        </div>
      </section>

      <section className="bg-brand-200">
        <div className="wrap section grid lg:grid-cols-[1.2fr_1fr] gap-12 lg:gap-16 items-start">
          <div>
            <h2 className="title-lg">{founder.title}</h2>
            <div className="mt-5 space-y-4 text-lg">
              <Paragraphs text={founder.text} />
            </div>
          </div>
          <div className="bg-white bag-shape p-6 sm:p-8">
            <h2 className="title-md">{reasons.title}</h2>
            <ul className="mt-4 space-y-3">
              {reasons.items.map((item) => (
                <li key={item} className="flex gap-3">
                  <Check
                    aria-hidden
                    className="w-5 h-5 mt-0.5 shrink-0 text-brand-600"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section wrap grid lg:grid-cols-[1fr_1.6fr] gap-6 lg:gap-16">
        <h2 className="title-lg">Looking after your bag</h2>
        <dl className="border-t border-brand-200">
          {care.map(({ title, text }) => (
            <div
              key={title}
              className="grid sm:grid-cols-[8rem_1fr] gap-x-6 gap-y-1 py-5 border-b border-brand-200"
            >
              <dt className="font-display text-lg font-medium">{title}</dt>
              <dd className="text-ink-soft">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-brand-100">
        <div className="wrap section text-center">
          <h2 className="title-lg max-w-2xl mx-auto">{promise.title}</h2>
          <p className="mt-4 text-lg max-w-xl mx-auto">{promise.text}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/shop" className="btn">
              Shop all bags
            </Link>
            <Link href="/contact" className="btn btn-line">
              Visit or contact us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
