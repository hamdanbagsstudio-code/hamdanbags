import { FREE_SHIPPING_FROM, SHIPPING_FEE, SITE } from "@/data/site";
import { formatINR } from "@/data/products";

export interface Policy {
  slug: string;
  title: string;
  intro: string;
  /** Shows a "draft wording" note until the studio signs off the text. */
  draft: boolean;
  sections: { heading: string; body: string[] }[];
}

export const POLICIES: Policy[] = [
  {
    slug: "shipping",
    title: "Shipping",
    intro: "What delivery costs and how to follow your order.",
    draft: true,
    sections: [
      {
        heading: "Shipping charges",
        body: [
          `Orders of ${formatINR(FREE_SHIPPING_FROM)} or more ship free. Below that, shipping is ${formatINR(SHIPPING_FEE)} per order. You see the exact charge before you pay.`,
        ],
      },
      {
        heading: "Delivery times",
        body: [
          "Dispatch and delivery times will be listed here before the shop opens.",
        ],
      },
      {
        heading: "Tracking your order",
        body: [
          "When your order leaves us, we send you a tracking number so you can follow it to your door.",
        ],
      },
      {
        heading: "Wrong address or missed delivery",
        body: [
          `Email ${SITE.email} with your order number as soon as you notice. We can change the address only until the parcel is handed to the courier.`,
        ],
      },
    ],
  },
  {
    slug: "returns",
    title: "Returns",
    intro: "What to do if your bag isn't right.",
    draft: true,
    sections: [
      {
        heading: "Returning a bag",
        body: [
          "Bags should come back unused, with their tags and packaging. The number of days you have to return a bag will be listed here before the shop opens.",
        ],
      },
      {
        heading: "How to start a return",
        body: [
          `Email ${SITE.email} with your order number and the reason for the return. We reply with the return address and next steps.`,
        ],
      },
      {
        heading: "Damaged or wrong item",
        body: [
          "Send us photos of the bag and the parcel along with your order number, and we will put it right.",
        ],
      },
      {
        heading: "Refunds",
        body: [
          "Once we receive and check the bag, we refund the payment method you used at checkout.",
        ],
      },
    ],
  },
  {
    slug: "privacy",
    title: "Privacy",
    intro: "What we collect, why we need it and who sees it.",
    draft: true,
    sections: [
      {
        heading: "What we collect",
        body: [
          "To deliver an order we need your name, phone number, email address and delivery address.",
        ],
      },
      {
        heading: "How we use it",
        body: [
          "We use your details to process and deliver your order, send you updates about it and answer your questions.",
        ],
      },
      {
        heading: "Who we share it with",
        body: [
          "Your delivery details go to the courier that brings your parcel. Payments are handled by our payment provider, so we never see or store your card number.",
        ],
      },
      {
        heading: "What stays on your device",
        body: [
          "Your bag and wishlist are saved in your own browser so they are still there when you come back. Clearing your browser data removes them.",
        ],
      },
      {
        heading: "Your choices",
        body: [
          `Email ${SITE.email} to see, correct or delete the details we hold about you.`,
        ],
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms",
    intro: "The terms that apply when you buy from us.",
    draft: true,
    sections: [
      {
        heading: "Orders",
        body: [
          "Your order is confirmed once payment goes through and we send you a confirmation. If a bag turns out to be unavailable, we tell you and refund you in full.",
        ],
      },
      {
        heading: "Prices",
        body: [
          "Prices are in Indian rupees. Shipping and any discount are shown separately before you pay.",
        ],
      },
      {
        heading: "Colours and photos",
        body: [
          "We photograph our bags as accurately as we can. Colours may look slightly different on your screen.",
        ],
      },
      {
        heading: "Using this website",
        body: [
          "The photos, logo and text on this website belong to Hamdan Bags Studio. Please ask before you use them.",
        ],
      },
    ],
  },
];
