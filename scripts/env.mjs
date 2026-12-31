import { Client } from "@neondatabase/serverless";

/** Reads a setting from .env and stops with a clear message if it is missing. */
export function env(name) {
  const value = process.env[name];
  if (!value) {
    console.error(`${name} is missing. Add it to .env (see .env.example).`);
    process.exit(1);
  }
  return value;
}

/** Runs one task on a single connection, then always closes it. */
export async function withDb(task) {
  const db = new Client(env("NEON_DATABASE_URL"));
  await db.connect();
  try {
    return await task(db);
  } finally {
    await db.end();
  }
}
