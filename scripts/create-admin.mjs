// Creates an admin, or sets a new password for an existing one.
// Usage: npm run admin:create
import { randomBytes, scrypt } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { promisify } from "node:util";
import { withDb } from "./env.mjs";

// Keep in step with src/lib/password.ts
const COST = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

/** Asks for a password without showing it. */
function askHidden(question) {
  const { stdin, stdout } = process;
  stdout.write(question);
  return new Promise((resolve) => {
    let value = "";
    stdin.setRawMode(true);
    stdin.setEncoding("utf8");
    stdin.resume();
    stdin.on("data", function onData(chunk) {
      for (const char of chunk) {
        if (char === "\r" || char === "\n") {
          stdin.off("data", onData);
          stdin.setRawMode(false);
          stdin.pause();
          stdout.write("\n");
          resolve(value);
          return;
        }
        if (char === "\u0003") process.exit(130);
        if (char === "\u007f" || char === "\b") value = value.slice(0, -1);
        else if (char >= " ") value += char;
      }
    });
  });
}

function stop(message) {
  console.error(message);
  process.exit(1);
}

if (!process.stdin.isTTY) stop("Run this in a terminal, so the password can be typed in privately.");

const rl = createInterface({ input: process.stdin, output: process.stdout });
const email = (await rl.question("Admin email: ")).trim().toLowerCase();
const name = (await rl.question("Admin name: ")).trim();
rl.close();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) stop("That email address isn't valid.");
if (!name) stop("Enter a name.");

const password = await askHidden("Password (12 characters or more, not shown): ");
if (password.length < 12 || password.length > 200) stop("Use 12 to 200 characters.");
if ((await askHidden("Type it again: ")) !== password) stop("The passwords don't match.");

const salt = randomBytes(16);
const key = await promisify(scrypt)(password.normalize("NFKC"), salt, 32, COST);

await withDb(async (db) => {
  await db.query("begin");
  const { rows: [{ id }] } = await db.query(
    `insert into admins (email, name, password_hash) values ($1, $2, $3)
     on conflict (email) do update set name = excluded.name, password_hash = excluded.password_hash
     returning id`,
    [email, name, `${salt.toString("base64")}.${key.toString("base64")}`]
  );
  // A new password signs out every device.
  await db.query("delete from admin_sessions where admin_id = $1", [id]);
  await db.query("commit");
});
console.log(`${email} can now sign in at /admin/login`);
