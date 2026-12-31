/**
 * Asks Cloudinary for a photo at a given width. Always WebP, which every
 * current browser can show, so each photo is only converted once per width.
 */
export function photoUrl(src: string, width: number): string {
  return src.startsWith("https://res.cloudinary.com/")
    ? src.replace("/upload/", `/upload/c_limit,w_${width},q_auto,f_webp/`)
    : src;
}
