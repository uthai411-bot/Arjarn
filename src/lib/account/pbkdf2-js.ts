// PBKDF2-HMAC-SHA256 in plain JavaScript, used ONLY when the browser has no WebCrypto
// (e.g. Huawei Browser hides crypto.subtle). Gives byte-for-byte the same result as WebCrypto,
// so the same password works on every device. HMAC inner/outer states are precomputed, so each
// iteration costs two SHA-256 blocks. Yields to the page every few thousand rounds.

const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);
const IV = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
const W = new Uint32Array(64);

/** One SHA-256 compression of 16 words `m` into state `h` (in place). */
function block(h: Uint32Array, m: Uint32Array) {
  for (let i = 0; i < 16; i++) W[i] = m[i];
  for (let i = 16; i < 64; i++) {
    const a = W[i - 15], b = W[i - 2];
    W[i] = (((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3)) + W[i - 7] + (((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10)) + W[i - 16];
  }
  let a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], k = h[7];
  for (let i = 0; i < 64; i++) {
    const t1 = (k + (((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7))) + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0;
    const t2 = ((((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10))) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
    k = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
  }
  h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += k;
}

/** SHA-256 of `prefixLen` bytes already absorbed into `state` plus `data`; returns the 8-word digest. */
function finish(state: Uint32Array, prefixLen: number, data: Uint8Array): Uint32Array {
  const h = state.slice();
  const total = prefixLen + data.length;
  const padded = new Uint8Array(Math.ceil((data.length + 9) / 64) * 64);
  padded.set(data);
  padded[data.length] = 0x80;
  const bits = total * 8;
  const dv = new DataView(padded.buffer);
  dv.setUint32(padded.length - 4, bits >>> 0);
  dv.setUint32(padded.length - 8, Math.floor(bits / 2 ** 32));
  const m = new Uint32Array(16);
  for (let off = 0; off < padded.length; off += 64) {
    for (let i = 0; i < 16; i++) m[i] = dv.getUint32(off + i * 4);
    block(h, m);
  }
  return h;
}

const words = (bytes: Uint8Array) => {
  const out = new Uint32Array(bytes.length / 4);
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  for (let i = 0; i < out.length; i++) out[i] = dv.getUint32(i * 4);
  return out;
};

export async function pbkdf2Sha256Js(password: Uint8Array, salt: Uint8Array, iterations: number): Promise<Uint8Array<ArrayBuffer>> {
  let key = password;
  if (key.length > 64) {
    const d = finish(new Uint32Array(IV), 0, key);
    key = new Uint8Array(32);
    const dv = new DataView(key.buffer);
    d.forEach((w, i) => dv.setUint32(i * 4, w));
  }
  const pad = (x: number) => {
    const b = new Uint8Array(64).fill(x);
    for (let i = 0; i < key.length; i++) b[i] ^= key[i];
    const h = new Uint32Array(IV);
    block(h, words(b));
    return h;
  };
  const inner = pad(0x36), outer = pad(0x5c);
  // first block (output is 32 bytes = exactly one PBKDF2 block, index 1)
  const s = new Uint8Array(salt.length + 4);
  s.set(salt);
  s[salt.length + 3] = 1;
  const u = new Uint8Array(32);
  const uv = new DataView(u.buffer);
  const put = (d: Uint32Array) => d.forEach((w, i) => uv.setUint32(i * 4, w));
  put(finish(outer, 64, wordsToBytes(finish(inner, 64, s))));
  const acc = words(u.slice());
  // later rounds: message is a fixed 32-byte digest, so pad once and reuse the block
  const m = new Uint32Array(16);
  m[8] = 0x80000000;
  m[15] = (64 + 32) * 8;
  let cur = words(u);
  for (let it = 1; it < iterations; it++) {
    for (let i = 0; i < 8; i++) m[i] = cur[i];
    const hi = inner.slice();
    block(hi, m);
    for (let i = 0; i < 8; i++) m[i] = hi[i];
    const ho = outer.slice();
    block(ho, m);
    cur = ho;
    for (let i = 0; i < 8; i++) acc[i] ^= ho[i];
    if (it % 20000 === 0) await new Promise((r) => setTimeout(r, 0));
  }
  return wordsToBytes(acc);
}

function wordsToBytes(w: Uint32Array): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(w.length * 4);
  const dv = new DataView(out.buffer);
  w.forEach((x, i) => dv.setUint32(i * 4, x));
  return out;
}

/** Plain SHA-256 (same fallback reason as above). */
export function sha256Js(data: Uint8Array): Uint8Array<ArrayBuffer> {
  return wordsToBytes(finish(new Uint32Array(IV), 0, data));
}
