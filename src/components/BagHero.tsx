import React from "react";

/** The bag outline from the logo, used as a window onto a photo. */
export default function BagHero({ src, alt }: { src: string; alt: string }) {
  return (
    <svg viewBox="0 0 765 611" role="img" aria-label={alt} className="w-full">
      <defs>
        <clipPath id="bag-window">
          <path d="M24 113H741L765 561Q765 611 715 611H50Q0 611 0 561Z" />
        </clipPath>
      </defs>
      <image
        href={src}
        x="-70"
        y="113"
        width="886"
        height="498"
        preserveAspectRatio="xMidYMid slice"
        clipPath="url(#bag-window)"
      />
      <g fill="none" strokeLinecap="round">
        <path
          d="M215 205C215 80 275 10 382 10S550 80 550 205"
          stroke="var(--color-brand-600)"
          strokeWidth="38"
        />
        <circle cx="215" cy="205" r="31" fill="var(--color-brand-600)" />
        <circle cx="550" cy="205" r="31" fill="var(--color-brand-600)" />
        <path
          d="M215 200C215 80 275 10 382 10S550 80 550 200"
          stroke="#fff"
          strokeWidth="18"
        />
      </g>
    </svg>
  );
}
