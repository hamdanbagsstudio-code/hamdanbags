import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { formatINR } from "@/lib/format";
import { getStore } from "@/lib/store";
import type { Settings } from "@/lib/types";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getStore()).policies.map((p) => ({ slug: p.slug }));
}

function shippingCharges({ shippingFee, freeShippingFrom }: Settings) {
  if (shippingFee === 0) return "Shipping is free on every order.";
  const fee = formatINR(shippingFee);
  return freeShippingFrom === null
    ? `Shipping is ${fee} per order.`
    : `Orders of ${formatINR(freeShippingFrom)} or more ship free. Below that, shipping is ${fee} per order.`;
}

/** Policies can use {email} and {shipping_charges}, so they never go out of date. */
function fillIn(text: string, settings: Settings) {
  return text
    .replaceAll("{email}", settings.email)
    .replaceAll("{shipping_charges}", shippingCharges(settings));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const policy = (await getStore()).policies.find((p) => p.slug === slug);
  return { title: policy?.title, description: policy?.intro };
}

export default async function PolicyPage({ params }: Props) {
  const { slug } = await params;
  const { policies, settings } = await getStore();
  const policy = policies.find((p) => p.slug === slug);
  if (!policy) notFound();

  return (
    <>
      <PageHeader title={policy.title} intro={policy.intro} />
      <div className="wrap py-10 sm:py-14 grid lg:grid-cols-[14rem_1fr] gap-10 lg:gap-16 items-start">
        <nav aria-label="Policies" className="lg:sticky lg:top-28">
          <ul className="flex lg:flex-col flex-wrap gap-x-6">
            {policies.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/policies/${p.slug}`}
                  aria-current={p.slug === slug ? "page" : undefined}
                  className={`inline-block py-2 text-lg border-b-2 ${
                    p.slug === slug
                      ? "border-brand-600 text-brand-700 font-semibold"
                      : "border-transparent hover:text-brand-700"
                  }`}
                >
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="max-w-2xl">
          {policy.draft && (
            <p className="bg-brand-100 rounded-b-2xl px-5 py-4 mb-10">
              Draft wording. This page will be finalised before the shop opens.
            </p>
          )}
          <div className="space-y-9">
            {policy.sections.map((s) => (
              <section key={s.heading}>
                <h2 className="title-md">{s.heading}</h2>
                {fillIn(s.text, settings)
                  .split(/\n\s*\n/)
                  .map((paragraph) => (
                    <p key={paragraph} className="mt-2 text-lg text-ink-soft">
                      {paragraph}
                    </p>
                  ))}
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
