// Cloud accounts: password keys, hashes, tokens and recovery codes (WebCrypto only, so the same code
// runs in the browser, in the Accounts Durable Object and in Node for the checks).
// Relative imports only: wrangler bundles this file for the Durable Object.
//
// Passwords are stretched twice:
//  1. in the browser: PBKDF2-SHA256, CLIENT_ITERATIONS rounds, salted with the username. The password
//     itself never leaves the device; the server only ever sees this 32-byte key.
//  2. on the server: PBKDF2-SHA256 again over that key with a random 16-byte salt per user,
//     SERVER_ITERATIONS rounds (kept small enough for the Workers free plan's 10 ms CPU per request).
// Someone who stole the database would have to pay both costs for every guess.

export const CLIENT_ITERATIONS = 300_000;
export const SERVER_ITERATIONS = 10_000;

const enc = new TextEncoder();

export function b64url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function fromB64url(s: string): Uint8Array<ArrayBuffer> {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function pbkdf2(secret: Uint8Array<ArrayBuffer>, salt: Uint8Array<ArrayBuffer>, iterations: number): Promise<Uint8Array<ArrayBuffer>> {
  // some browsers (Huawei Browser) hide WebCrypto: same result from plain JS, just slower
  if (!globalThis.crypto?.subtle) return (await import("./pbkdf2-js")).pbkdf2Sha256Js(secret, salt, iterations);
  const key = await crypto.subtle.importKey("raw", secret, "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256));
}

/** Browser side: the key sent instead of the password. Changing the username changes the key. */
export async function clientKey(username: string, password: string, iterations = CLIENT_ITERATIONS): Promise<string> {
  const salt = enc.encode(`botopia-account-v1:${username.trim().toLowerCase()}`);
  return b64url(await pbkdf2(enc.encode(password.normalize("NFKC")), salt, iterations));
}

/** Server side: "p2$<iterations>$<salt>$<hash>". */
export async function hashKey(key: string, iterations = SERVER_ITERATIONS): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const h = await pbkdf2(fromB64url(key), salt, iterations);
  return `p2$${iterations}$${b64url(salt)}$${b64url(h)}`;
}

/** Checks a key against a stored hash in constant time; `rehash` when the stored cost is out of date. */
export async function verifyKey(key: string, stored: string, iterations = SERVER_ITERATIONS): Promise<{ ok: boolean; rehash: boolean }> {
  const [tag, it, salt, hash] = stored.split("$");
  const n = Number(it);
  if (tag !== "p2" || !Number.isInteger(n) || n < 1 || n > 100_000 || !salt || !hash) return { ok: false, rehash: false };
  const h = await pbkdf2(fromB64url(key), fromB64url(salt), n);
  const ok = sameBytes(h, fromB64url(hash));
  return { ok, rehash: ok && n !== iterations };
}

/** Same work as verifyKey for a username that does not exist, so timing does not tell. */
export async function dummyVerify(key: string, iterations = SERVER_ITERATIONS): Promise<void> {
  await pbkdf2(fromB64url(key), new Uint8Array(16), iterations);
}

export function sameBytes(a: Uint8Array, b: Uint8Array): boolean {
  let diff = a.length ^ b.length;
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return diff === 0;
}

/** Constant-time string compare (only the length can leak). */
export const sameText = (a: string, b: string): boolean => sameBytes(enc.encode(a), enc.encode(b));

export async function sha256hex(s: string): Promise<string> {
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s)));
  return [...d].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export const randomToken = (bytes = 32): string => b64url(crypto.getRandomValues(new Uint8Array(bytes)));

const ID_CHARS = "abcdefghijkmnpqrstuvwxyz23456789";
/** Ids like "c7k2m9...": c = child, p = parent, f = family, s = session. */
export function randomId(prefix: "c" | "p" | "f" | "s"): string {
  const r = crypto.getRandomValues(new Uint8Array(12));
  return prefix + [...r].map((b) => ID_CHARS[b % 32]).join("");
}

// Recovery codes: 16 characters (about 78 bits) from an alphabet without look-alikes (no I, L, O,
// U, 0 or 1), shown as 4 groups of 4.
const CODE_CHARS = "ABCDEFGHJKMNPQRSTVWXYZ23456789"; // 30 symbols
export function newRecoveryCode(): string {
  let s = "";
  while (s.length < 16) {
    for (const b of crypto.getRandomValues(new Uint8Array(24))) if (b < 240 && s.length < 16) s += CODE_CHARS[b % 30];
  }
  return `${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8, 12)}-${s.slice(12)}`;
}

/** What people type back: case, spaces and dashes don't matter. */
export const normRecovery = (raw: string): string => raw.toUpperCase().replace(/[^A-Z0-9]/g, "");

export const hashRecovery = (code: string): Promise<string> => sha256hex(`recovery:${normRecovery(code)}`);
