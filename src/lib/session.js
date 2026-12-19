import "server-only";
import { createHmac, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE_NAME = "admin_session";
const SESSION_SECONDS = 7 * 24 * 60 * 60;
const scryptAsync = promisify(scrypt);

function getSettings() {
  const { ADMIN_PASSWORD_HASH, SESSION_SECRET } = process.env;
  if (!/^[0-9a-f]{32}:[0-9a-f]{128}$/.test(ADMIN_PASSWORD_HASH ?? "")) {
    throw new Error("Set ADMIN_PASSWORD_HASH in .env.local. Run scripts/hashPassword.mjs.");
  }
  if ((SESSION_SECRET ?? "").length < 32) {
    throw new Error("Set SESSION_SECRET in .env.local. Run scripts/hashPassword.mjs.");
  }
  return { passwordHash: ADMIN_PASSWORD_HASH, secret: SESSION_SECRET };
}

export async function isCorrectPassword(password) {
  const [salt, hash] = getSettings().passwordHash.split(":");
  const expected = Buffer.from(hash, "hex");
  const actual = await scryptAsync(password, Buffer.from(salt, "hex"), expected.length);
  return timingSafeEqual(actual, expected);
}

// The password hash is part of the signature, so changing the password logs everyone out.
function sign(expiresAt) {
  const { passwordHash, secret } = getSettings();
  return createHmac("sha256", secret).update(`${expiresAt}.${passwordHash}`).digest("hex");
}

export async function createSession() {
  const expiresAt = Date.now() + SESSION_SECONDS * 1000;
  (await cookies()).set(COOKIE_NAME, `${expiresAt}.${sign(expiresAt)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_SECONDS,
    path: "/",
  });
}

export async function deleteSession() {
  (await cookies()).delete(COOKIE_NAME);
}

async function isAdmin() {
  const cookie = (await cookies()).get(COOKIE_NAME)?.value;
  const [, expiresAt, signature] = cookie?.match(/^(\d+)\.([0-9a-f]{64})$/) ?? [];
  if (!signature) return false;

  // Next.js prepares pages in advance, so this makes the expiry check wait for a real visit.
  await io();

  const isSigned = timingSafeEqual(Buffer.from(signature), Buffer.from(sign(expiresAt)));
  return isSigned && Number(expiresAt) > Date.now();
}

// Call this before reading or changing anything private. `redirect` works by throwing, so
// don't call it inside a `try` that catches everything.
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
