"use client";

export interface ImageLoaderProps {
  src: string;
  width: number;
  quality?: number;
}

/**
 * Custom image loader that bypasses Vercel's image optimizer.
 * Supports local /images/* assets and Cloudinary transformation URLs.
 */
export default function customImageLoader({ src, width, quality }: ImageLoaderProps): string {
  if (src.startsWith("https://res.cloudinary.com/")) {
    const q = quality ?? 80;
    return src.replace("/upload/", `/upload/f_auto,q_${q},w_${width}/`);
  }
  return src;
}
