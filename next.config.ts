import type { NextConfig } from "next";

// `npm run cf:build` sets AJARN_STATIC=1: every page is exported as a ready-made file (out/) for
// Cloudflare, which serves files without running code. The API routes (route.ts) are left out of
// that build; on Cloudflare, worker.ts answers /api/* instead.
const STATIC = process.env.AJARN_STATIC === "1";

const nextConfig: NextConfig = {
  // let a tablet on the home Wi-Fi open the dev server (dev only); set in .env.local, e.g.
  // AJARN_DEV_ORIGINS=192.168.x.y (this computer's Wi-Fi address)
  allowedDevOrigins: (process.env.AJARN_DEV_ORIGINS ?? "").split(",").filter(Boolean),
  ...(STATIC
    ? { output: "export" as const, pageExtensions: ["tsx"], images: { unoptimized: true } }
    : {
        async headers() {
          return [
            {
              source: "/sw.js",
              headers: [
                { key: "Cache-Control", value: "no-cache" },
                { key: "Content-Type", value: "application/javascript" },
              ],
            },
          ];
        },
      }),
};

export default nextConfig;
