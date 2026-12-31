import "server-only";
import { neon } from "@neondatabase/serverless";

/**
 * Neon over HTTPS: each query is one request and no connection stays open, so
 * the database can go to sleep between visits.
 */
function connect() {
  const url = process.env.NEON_DATABASE_URL;
  if (!url) {
    throw new Error(
      "NEON_DATABASE_URL is missing. Add it to .env, or to the project's Environment Variables on Vercel.",
    );
  }
  return neon(url);
}

let client: ReturnType<typeof connect> | undefined;

export function db() {
  return (client ??= connect());
}
