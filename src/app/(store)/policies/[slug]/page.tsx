import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { POLICIES } from "@/data/policies";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return POLICIES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const policy = POLICIES.find((p) => p.slug === slug);
  return { title: policy?.title, description: policy?.intro };
}

export default async function PolicyPage({ params }: Props) {
  const { slug } = await params;
  const policy = POLICIES.find((p) => p.slug === slug);
  if (!policy) notFound();

  return (
    <>
      <PageHeader title={policy.title} intro={policy.intro} />
      <div className="wrap py-10 sm:py-14 grid lg:grid-cols-[14rem_1fr] gap-10 lg:gap-16 items-start">
        <nav aria-label="Policies" className="lg:sticky lg:top-28">
          <ul className="flex lg:flex-col flex-wrap gap-x-6">
            {POLICIES.map((p) => (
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
                {s.body.map((text) => (
                  <p key={text} className="mt-2 text-lg text-ink-soft">
                    {text}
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
