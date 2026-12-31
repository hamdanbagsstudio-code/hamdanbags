// Applies every file in db/migrations that has not run yet, in order.
import { readdir, readFile } from "node:fs/promises";
import { withDb } from "./env.mjs";

const folder = new URL("../db/migrations/", import.meta.url);

await withDb(async (db) => {
  await db.query(
    "create table if not exists migrations (name text primary key, ran_at timestamptz not null default now())"
  );
  const { rows } = await db.query("select name from migrations");
  const done = new Set(rows.map((r) => r.name));
  const files = (await readdir(folder)).filter((f) => f.endsWith(".sql")).sort();

  for (const file of files.filter((f) => !done.has(f))) {
    const text = await readFile(new URL(file, folder), "utf8");
    await db.query("begin");
    try {
      await db.query(text);
      await db.query("insert into migrations (name) values ($1)", [file]);
      await db.query("commit");
      console.log(`Applied ${file}`);
    } catch (error) {
      await db.query("rollback");
      throw error;
    }
  }
  console.log("Database is up to date.");
});
