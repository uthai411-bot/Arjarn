// Search YouTube for lesson videos: node scripts/yt-search.mjs "query" ["query2" ...]
// Prints id | length | views | channel | title. Content authoring only; the app never calls this.
for (const query of process.argv.slice(2)) {
  console.log(`## ${query}`);
  const res = await fetch(`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&hl=en&gl=US`, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; BotopiaMediaBot/1.0)", "Accept-Language": "en-US,en" },
  });
  const html = await res.text();
  const m = /ytInitialData\s*=\s*(\{.*?\});\s*<\/script>/s.exec(html);
  if (!m) {
    console.log(`(no result data, http ${res.status})`);
    continue;
  }
  const found = [];
  const walk = (o) => {
    if (!o || typeof o !== "object") return;
    if (o.videoRenderer) found.push(o.videoRenderer);
    else Object.values(o).forEach(walk);
  };
  walk(JSON.parse(m[1]));
  for (const v of found.slice(0, 12))
    console.log([v.videoId, v.lengthText?.simpleText ?? "?", v.viewCountText?.simpleText ?? "?", v.ownerText?.runs?.[0]?.text ?? "?", v.title?.runs?.[0]?.text ?? "?"].join(" | "));
}
