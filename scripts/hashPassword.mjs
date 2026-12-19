// Makes the admin login settings for .env.local. Run: node scripts/hashPassword.mjs
import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline/promises";

const MIN_LENGTH = 12;

const prompt = createInterface({ input: process.stdin, output: process.stdout });
const password = await prompt.question("New admin password (it shows as you type): ");
prompt.close();

if (password.length < MIN_LENGTH) {
  console.error(`Use at least ${MIN_LENGTH} characters.`);
  process.exit(1);
}

const salt = randomBytes(16);
console.log("\nAdd these to .env.local and to your host:\n");
console.log(`ADMIN_PASSWORD_HASH=${salt.toString("hex")}:${scryptSync(password, salt, 64).toString("hex")}`);
console.log(`SESSION_SECRET=${randomBytes(32).toString("hex")}`);
