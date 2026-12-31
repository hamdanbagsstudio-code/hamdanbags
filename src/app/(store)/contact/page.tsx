import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import PageHeader from "@/components/PageHeader";
import { phoneLink, whatsappLink } from "@/lib/contact";
import { getStore } from "@/lib/store";

export const metadata: Metadata = {
  title: "Contact",
  description: "Ask us about a bag, an order or an exchange.",
};

export default async function ContactPage() {
  const { settings } = await getStore();

  return (
    <>
      <PageHeader
        title="Contact"
        intro="Ask us about a bag, an order or an exchange, or visit us in the shop."
      />
      <div className="section wrap grid lg:grid-cols-[1.4fr_1fr] gap-12 lg:gap-16 items-start">
        <ContactForm email={settings.email} />
        <div className="bg-brand-50 bag-shape p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="title-md mb-1">Email</h2>
            <a href={`mailto:${settings.email}`} className="link break-words">
              {settings.email}
            </a>
          </div>
          {settings.phone && (
            <div>
              <h2 className="title-md mb-1">Phone and WhatsApp</h2>
              <a href={phoneLink(settings.phone)} className="link">
                {settings.phone}
              </a>
              <br />
              <a
                href={whatsappLink(settings.phone)}
                target="_blank"
                rel="noreferrer"
                className="link inline-block py-1.5"
              >
                Chat on WhatsApp
              </a>
            </div>
          )}
          {settings.address && (
            <div>
              <h2 className="title-md mb-1">Address</h2>
              <address className="not-italic text-ink-soft whitespace-pre-line">
                {settings.address}
              </address>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${settings.name}, ${settings.address.replace(/\n/g, ", ")}`,
                )}`}
                target="_blank"
                rel="noreferrer"
                className="link inline-block py-1.5"
              >
                Find us on Google Maps
              </a>
            </div>
          )}
          {settings.hours && (
            <div>
              <h2 className="title-md mb-1">Hours</h2>
              <p className="text-ink-soft">{settings.hours}</p>
            </div>
          )}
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
                  Damaged or wrong item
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
