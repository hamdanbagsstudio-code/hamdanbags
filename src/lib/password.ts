import "server-only";
import { randomBytes, scrypt } from "node:crypto";
import { sameText } from "@/lib/secret";

// Keep in step with scripts/create-admin.mjs
const COST = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

function derive(password: string, salt: Buffer): Promise<string> {
  return new Promise((resolve, reject) =>
    scrypt(password.normalize("NFKC"), salt, 32, COST, (error, key) =>
      error ? reject(error) : resolve(key.toString("base64")),
    ),
  );
}

/** With no stored hash it still does the work, so timing reveals nothing. */
export async function checkPassword(password: string, stored?: string) {
  const [salt, key] = stored?.split(".") ?? [];
  const actual = await derive(
    password,
    salt ? Buffer.from(salt, "base64") : randomBytes(16),
  );
  return key !== undefined && sameText(actual, key);
}
