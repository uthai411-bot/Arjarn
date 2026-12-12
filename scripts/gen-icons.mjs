// Draws the Botopia app icon (a friendly robot on a little island) from one list of shapes, then writes
// it as SVG and as the PNG/ICO sizes the PWA manifest, Apple touch icon and favicon need.
// No image libraries: shapes are rasterised here (4x4 supersampling) and PNGs encoded with node:zlib.
// Run: node scripts/gen-icons.mjs

import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const S = 512; // design units; the whole square is drawn so it also works as a maskable icon
const SKY = ["#7fd3ff", "#3d9be9"]; // top -> bottom
const shapes = [
  { t: "rect", x: 0, y: 430, w: 512, h: 82, r: 0, c: "#2f86da" }, // sea
  { t: "ellipse", cx: 256, cy: 418, rx: 196, ry: 50, c: "#f6d67a" }, // sand
  { t: "ellipse", cx: 256, cy: 404, rx: 176, ry: 40, c: "#43c463" }, // grass
  { t: "rect", x: 196, y: 300, w: 120, h: 100, r: 24, c: "#ff7a45" }, // body
  { t: "circle", cx: 256, cy: 352, r: 13, c: "#ffc23d" }, // chest light
  { t: "rect", x: 132, y: 200, w: 20, h: 64, r: 10, c: "#ff7a45" }, // left ear
  { t: "rect", x: 360, y: 200, w: 20, h: 64, r: 10, c: "#ff7a45" }, // right ear
  { t: "rect", x: 250, y: 96, w: 12, h: 56, r: 6, c: "#1d2a36" }, // antenna
  { t: "circle", cx: 256, cy: 90, r: 22, c: "#ffc23d" }, // antenna ball
  { t: "rect", x: 150, y: 146, w: 212, h: 172, r: 50, c: "#ffffff" }, // head
  { t: "rect", x: 174, y: 172, w: 164, h: 120, r: 36, c: "#1d2a36" }, // face screen
  { t: "circle", cx: 224, cy: 224, r: 19, c: "#6ff2d0" }, // eyes
  { t: "circle", cx: 288, cy: 224, r: 19, c: "#6ff2d0" },
  { t: "arc", cx: 256, cy: 238, r: 30, from: 30, to: 150, w: 10, c: "#6ff2d0" }, // smile
];

// ---------- SVG ----------
const f = (n) => +n.toFixed(2);
const arcEnd = (s, deg) => [f(s.cx + s.r * Math.cos((deg * Math.PI) / 180)), f(s.cy + s.r * Math.sin((deg * Math.PI) / 180))];
const svgShape = (s) => {
  if (s.t === "rect") return `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}"${s.r ? ` rx="${s.r}"` : ""} fill="${s.c}"/>`;
  if (s.t === "circle") return `<circle cx="${s.cx}" cy="${s.cy}" r="${s.r}" fill="${s.c}"/>`;
  if (s.t === "ellipse") return `<ellipse cx="${s.cx}" cy="${s.cy}" rx="${s.rx}" ry="${s.ry}" fill="${s.c}"/>`;
  const [x1, y1] = arcEnd(s, s.to);
  const [x2, y2] = arcEnd(s, s.from);
  return `<path d="M${x1} ${y1}A${s.r} ${s.r} 0 0 0 ${x2} ${y2}" fill="none" stroke="${s.c}" stroke-width="${s.w}" stroke-linecap="round"/>`;
};
const svg = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}">`,
  `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SKY[0]}"/><stop offset="1" stop-color="${SKY[1]}"/></linearGradient></defs>`,
  `<rect width="${S}" height="${S}" fill="url(#sky)"/>`,
  ...shapes.map(svgShape),
  `</svg>`,
  "",
].join("\n");

// ---------- raster ----------
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const inside = (s, x, y) => {
  if (s.t === "circle") return (x - s.cx) ** 2 + (y - s.cy) ** 2 <= s.r * s.r;
  if (s.t === "ellipse") return ((x - s.cx) / s.rx) ** 2 + ((y - s.cy) / s.ry) ** 2 <= 1;
  if (s.t === "rect") {
    if (x < s.x || x > s.x + s.w || y < s.y || y > s.y + s.h) return false;
    const r = s.r;
    const dx = Math.max(s.x + r - x, 0, x - (s.x + s.w - r));
    const dy = Math.max(s.y + r - y, 0, y - (s.y + s.h - r));
    return dx * dx + dy * dy <= r * r;
  }
  // arc stroke with round caps (angles in degrees, y pointing down)
  let a = (Math.atan2(y - s.cy, x - s.cx) * 180) / Math.PI;
  if (a < 0) a += 360;
  const half = s.w / 2;
  if (a >= s.from && a <= s.to) return Math.abs(Math.hypot(x - s.cx, y - s.cy) - s.r) <= half;
  return [s.from, s.to].some((deg) => {
    const [ex, ey] = arcEnd(s, deg);
    return (x - ex) ** 2 + (y - ey) ** 2 <= half * half;
  });
};
const cols = shapes.map((s) => hex(s.c));
const sky = SKY.map(hex);

function render(size) {
  const px = Buffer.alloc(size * size * 4);
  const k = S / size;
  const N = 4;
  for (let py = 0; py < size; py++) {
    for (let pxl = 0; pxl < size; pxl++) {
      let r = 0, g = 0, b = 0;
      for (let sy = 0; sy < N; sy++) {
        for (let sx = 0; sx < N; sx++) {
          const x = (pxl + (sx + 0.5) / N) * k;
          const y = (py + (sy + 0.5) / N) * k;
          const t = y / S;
          let c = [0, 1, 2].map((i) => sky[0][i] + (sky[1][i] - sky[0][i]) * t);
          for (let i = 0; i < shapes.length; i++) if (inside(shapes[i], x, y)) c = cols[i];
          r += c[0];
          g += c[1];
          b += c[2];
        }
      }
      const o = (py * size + pxl) * 4;
      px[o] = Math.round(r / (N * N));
      px[o + 1] = Math.round(g / (N * N));
      px[o + 2] = Math.round(b / (N * N));
      px[o + 3] = 255;
    }
  }
  return px;
}

// ---------- PNG / ICO ----------
const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let i = 0; i < 8; i++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};
function png(size) {
  const px = render(size);
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) px.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
function ico(sizes) {
  const imgs = sizes.map(png);
  const head = Buffer.alloc(6 + 16 * imgs.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(imgs.length, 4);
  let offset = head.length;
  imgs.forEach((img, i) => {
    const e = 6 + 16 * i;
    head[e] = sizes[i] % 256;
    head[e + 1] = sizes[i] % 256;
    head.writeUInt16LE(1, e + 4); // planes
    head.writeUInt16LE(32, e + 6); // bits per pixel
    head.writeUInt32LE(img.length, e + 8);
    head.writeUInt32LE(offset, e + 12);
    offset += img.length;
  });
  return Buffer.concat([head, ...imgs]);
}

writeFileSync("src/app/icon.svg", svg); // Next serves it as /icon.svg (also listed in the manifest)
writeFileSync("public/icon-192.png", png(192));
writeFileSync("public/icon-512.png", png(512));
writeFileSync("src/app/apple-icon.png", png(180));
writeFileSync("src/app/favicon.ico", ico([16, 32, 48]));
console.log("Botopia icons written: public/icon-192.png, public/icon-512.png, src/app/icon.svg, src/app/apple-icon.png, src/app/favicon.ico");
