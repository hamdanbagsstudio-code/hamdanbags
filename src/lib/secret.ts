import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Signs a value with a key only the server can work out. Each purpose gets its
 * own key, taken from the database password, so there is no extra secret to set
 * up and changing that password also ends every admin session.
 */
export function sign(purpose: "session" | "visitor", value: string): string {
  const url = process.env.NEON_DATABASE_URL;
  if (!url) throw new Error("NEON_DATABASE_URL is missing.");
  const key = createHmac("sha256", url).update(`hamdan:${purpose}`).digest();
  return createHmac("sha256", key).update(value).digest("base64url");
}

export function sameText(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
