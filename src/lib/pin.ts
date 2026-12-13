const PIN_HASH_KEY = "ajarn.parentPinHash";
const DEFAULT_PIN = "0000";

async function hashPin(pin: string): Promise<string> {
  const data = new TextEncoder().encode(pin);
  const digest = globalThis.crypto?.subtle ? await crypto.subtle.digest("SHA-256", data) : (await import("./account/pbkdf2-js")).sha256Js(data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function getStoredPinHash(): Promise<string> {
  const existing = window.localStorage.getItem(PIN_HASH_KEY);
  if (existing) return existing;
  const defaultHash = await hashPin(DEFAULT_PIN);
  window.localStorage.setItem(PIN_HASH_KEY, defaultHash);
  return defaultHash;
}

export async function verifyPin(pin: string): Promise<boolean> {
  const stored = await getStoredPinHash();
  const candidate = await hashPin(pin);
  return candidate === stored;
}

export async function setPin(newPin: string): Promise<void> {
  const hash = await hashPin(newPin);
  window.localStorage.setItem(PIN_HASH_KEY, hash);
}
