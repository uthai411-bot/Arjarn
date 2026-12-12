// The old address (the worker named "ajarn" on workers.dev) now only sends people to Botopia:
// every request gets a 301 to the same path and query on https://botopia.samud.ai.
// Deployed on its own with `npm run cf:deploy:redirect` (wrangler.redirect.jsonc), so the real
// site (worker "botopia", wrangler.jsonc) keeps serving its pages as free static files.

export const NEW_ORIGIN = "https://botopia.samud.ai";

/** The same path and query on the new address. */
export function movedTo(reqUrl: string): string {
  const url = new URL(reqUrl);
  return NEW_ORIGIN + url.pathname + url.search;
}

const redirect = {
  fetch(req: Request): Response {
    return new Response(null, {
      status: 301,
      headers: { location: movedTo(req.url), "cache-control": "public, max-age=86400" },
    });
  },
};

export default redirect;
