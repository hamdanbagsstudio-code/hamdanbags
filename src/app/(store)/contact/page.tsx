import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import PageHeader from "@/components/PageHeader";
import { SITE } from "@/data/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Ask Hamdan Bags Studio about a bag, an order or a return.",
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        title="Contact"
        intro="Ask us about a bag, an order or a return."
      />
      <div className="section wrap grid lg:grid-cols-[1.4fr_1fr] gap-12 lg:gap-16 items-start">
        <ContactForm />
        <div className="bg-brand-50 bag-shape p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="title-md mb-1">Email</h2>
            <a href={`mailto:${SITE.email}`} className="link break-words">
              {SITE.email}
            </a>
          </div>
          <div>
            <h2 className="title-md mb-1">Hours</h2>
            <p className="text-ink-soft">{SITE.hours}</p>
          </div>
          <div>
            <h2 className="title-md mb-1">Quick answers</h2>
            <ul>
              <li>
                <Link
                  href="/policies/shipping"
                  className="link inline-block py-1.5"
                >
                  Shipping charges and tracking
                </Link>
              </li>
              <li>
                <Link
                  href="/policies/returns"
                  className="link inline-block py-1.5"
                >
                  Returning a bag
                </Link>
              </li>
              <li>
                <Link href="/about" className="link inline-block py-1.5">
                  Looking after your bag
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
