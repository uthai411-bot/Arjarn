// Small drawings for words that have no emoji. Lesson text uses them as {{pic: towel}}: shown in the line like an emoji
// (RichText), skipped by read-aloud (voice.ts). verify-school checks that every name used exists here.
// Each value is the inside of an <svg viewBox="0 0 64 64">.
const ART: Record<string, string> = {
  towel: '<path d="M4 12h56" stroke="#8a5a2b" stroke-width="4" stroke-linecap="round"/><path d="M14 10h36v44H14z" fill="#4fb3f0" stroke="#1f2a44" stroke-width="2.5" stroke-linejoin="round"/><path d="M15.2 20h33.6v6H15.2zM15.2 34h33.6v6H15.2z" fill="#fff"/><path d="M15.2 45h33.6v3H15.2z" fill="#ffd54f"/><path d="M18 54v5M25 54v5M32 54v5M39 54v5M46 54v5" stroke="#1f2a44" stroke-width="2.5" stroke-linecap="round"/>',
  jam: '<path d="M16 20h32c4 3 5 6 5 10v21c0 5-3 8-8 8H19c-5 0-8-3-8-8V30c0-4 1-7 5-10z" fill="#e53950" stroke="#1f2a44" stroke-width="2.5" stroke-linejoin="round"/><path d="M14 7h36v13H14z" fill="#ffd54f" stroke="#1f2a44" stroke-width="2.5" stroke-linejoin="round"/><path d="M22 8v11M32 8v11M42 8v11" stroke="#c99a1a" stroke-width="2"/><rect x="17" y="28" width="30" height="24" rx="4" fill="#fff" stroke="#1f2a44" stroke-width="2"/><path d="M32 48c-6-3-8-8-6-11 2-2 10-2 12 0 2 3 0 8-6 11z" fill="#e53950"/><path d="M26 36l6-4 6 4-6 2z" fill="#3fa34d"/>',
  igloo: '<path d="M2 56h60" stroke="#9fc6dd" stroke-width="5" stroke-linecap="round"/><path d="M6 54C6 26 20 10 34 10s25 16 25 44z" fill="#e8f6ff" stroke="#1f2a44" stroke-width="2.5" stroke-linejoin="round"/><path d="M12 38h43M18 24h32M26 12v12M42 12v12M20 24v14M34 24v14M47 24v14M50 38v16" stroke="#7fb4d3" stroke-width="2" fill="none"/><path d="M14 54V45c0-7 5-11 11-11s11 4 11 11v9z" fill="#cfe9f8" stroke="#1f2a44" stroke-width="2.5"/><path d="M19 54v-8c0-4 3-6 6-6s6 2 6 6v8z" fill="#2b3a5c"/>',
};

/** The drawing as an image address, or null when there is no drawing with this name. */
export function wordPic(name: string): string | null {
  const art = ART[name];
  return art ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${art}</svg>`)}` : null;
}
