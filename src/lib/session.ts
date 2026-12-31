import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/lib/db";
import { sameText, sign } from "@/lib/secret";

const LIVE = process.env.NODE_ENV === "production";
// "__Host-" makes the browser refuse the cookie unless it is secure and ours.
const COOKIE = LIVE ? "__Host-hamdan-admin" : "hamdan-admin";
const HOURS = 12;

export interface Admin {
  id: number;
  email: string;
  name: string;
}

const hash = (token: string) =>
  createHash("sha256").update(token).digest("hex");

export async function startSession(adminId: number) {
  const token = randomBytes(32).toString("base64url");
  const sql = db();
  await sql`insert into admin_sessions (token_hash, admin_id, expires_at)
            values (${hash(token)}, ${adminId}, now() + make_interval(hours => ${HOURS}))`;
  (await cookies()).set(COOKIE, `${token}.${sign("session", token)}`, {
    httpOnly: true,
    secure: LIVE,
    sameSite: "lax",
    path: "/",
    maxAge: HOURS * 3600,
  });
}

/** Made-up cookies fail the signature check, so they never reach the database. */
async function readToken(): Promise<string | null> {
  const value = (await cookies()).get(COOKIE)?.value ?? "";
  const [token, signature] = value.split(".");
  return token && signature && sameText(sign("session", token), signature)
    ? token
    : null;
}

export async function endSession() {
  const token = await readToken();
  if (token) {
    const sql = db();
    await sql`delete from admin_sessions where token_hash = ${hash(token)}`;
  }
  (await cookies()).delete({ name: COOKIE, path: "/", secure: LIVE });
}

export const getAdmin = cache(async (): Promise<Admin | null> => {
  const token = await readToken();
  if (!token) return null;
  const sql = db();
  const [admin] = await sql`
    select a.id, a.email, a.name from admin_sessions s
    join admins a on a.id = s.admin_id
    where s.token_hash = ${hash(token)} and s.expires_at > now()`;
  return (admin as Admin) ?? null;
});

/** Every admin page and every admin action calls this first. */
export async function requireAdmin(): Promise<Admin> {
  return (await getAdmin()) ?? redirect("/admin/login");
}
