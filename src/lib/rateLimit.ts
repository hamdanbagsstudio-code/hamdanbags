import "server-only";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { sign } from "@/lib/secret";

/** A code for the visitor's IP address, so the address itself is never stored. */
export async function visitorKey(): Promise<string> {
  const h = await headers();
  // Vercel sets these itself, so a visitor cannot fake them there.
  const ip =
    h.get("x-real-ip") ??
    h.get("x-forwarded-for")?.split(",")[0].trim() ??
    "local";
  return sign("visitor", ip).slice(0, 22);
}

const seen = new Map<string, { hits: number; resetsAt: number }>();

/**
 * First line of defence, held in memory. It is per server instance, but it
 * stops a flood before it can wake the database.
 */
export function allowInMemory(key: string, limit: number, seconds: number) {
  const now = Date.now();
  if (seen.size > 5000) {
    for (const [k, v] of seen) if (v.resetsAt <= now) seen.delete(k);
    if (seen.size > 5000) seen.clear();
  }
  const entry = seen.get(key);
  if (!entry || entry.resetsAt <= now) {
    seen.set(key, { hits: 1, resetsAt: now + seconds * 1000 });
    return true;
  }
  entry.hits += 1;
  return entry.hits <= limit;
}

/** The exact count, shared by every server instance. */
export async function allow(key: string, limit: number, seconds: number) {
  if (!allowInMemory(key, limit, seconds)) return false;
  const sql = db();
  const [row] =
    await sql`select hit_rate_limit(${key}, ${limit}, ${seconds}) as ok`;
  return row.ok === true;
}
