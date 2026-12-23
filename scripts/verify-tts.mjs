// Checks the Thai server voice (src/lib/tts, src/lib/api/tts.ts, src/lib/school/server-voice.ts) without the
// network: the Sec-MS-GEC token port (vectors from the version the live service accepted on 2026-12-13), the
// request messages, audio-frame parsing, the sign-in gate and the client's text splitting.
// `node scripts/verify-tts.mjs --live` also asks the real service once (needs internet).

import { secMsGec } from "../src/lib/tts/edge-token.ts";
import { audioOf, isTurnEnd, isVoice, requestMessages, stamp, connectUrl, connectHeaders, PITCH_RE, RATE_RE } from "../src/lib/tts/edge-tts.ts";
import { needFor } from "../src/lib/account/gate.ts";
import { pieces } from "../src/lib/school/server-voice.ts";
import { gameTone, moodDelta, moodParts, partClips } from "../src/lib/game/narrate.ts";

let fails = 0;
let n = 0;
const ok = (cond, what) => {
  n++;
  if (!cond) {
    fails++;
    console.log(`  ✗ ${what}`);
  }
};

// token: same 5-minute window gives the same token; known vectors
const A = "D178DBD9BDFD6A4A-7697B21D22614C823CAB584ED182494290B52F4BCF5A95497A953BCD4780A81D";
ok(secMsGec(1765584000) === A, "token vector 1");
ok(secMsGec(1765584299) === A, "token stays the same inside a 5-minute window");
ok(secMsGec(1765584300) !== A, "token changes at the next window");
ok(secMsGec(1798000000.7) === "E34A083DE9C21528-206EE26E9122C0E7BCAC71A0308AF76C228639BE8FC3CF947FB2F5A7D6D73292", "token vector 2");
ok(/^[0-9A-F]{16}-[0-9A-F]{64}$/.test(secMsGec(Date.now() / 1000)), "token shape");

// messages
const now = new Date(Date.UTC(2026, 11, 13, 4, 5, 6));
ok(stamp(now) === "Sun Dec 13 2026 04:05:06 GMT+0000 (Coordinated Universal Time)", "timestamp text");
const [config, ssml] = requestMessages("ครู <ดี> & เก่ง", { rate: "+5%", pitch: "-2Hz" }, now);
ok(config.includes("Path:speech.config\r\n\r\n") && config.endsWith("\r\n") && config.includes("audio-24khz-48kbitrate-mono-mp3"), "speech.config message");
ok(ssml.includes("X-Timestamp:Sun Dec 13 2026 04:05:06 GMT+0000 (Coordinated Universal Time)Z\r\n") && ssml.includes("Path:ssml\r\n\r\n<speak "), "ssml headers");
ok(ssml.includes("<voice name='th-TH-NiwatNeural'>") && ssml.includes("rate='+5%'") && ssml.includes("pitch='-2Hz'"), "ssml voice and prosody");
ok(ssml.includes("ครู &lt;ดี&gt; &amp; เก่ง"), "text is escaped");
ok(requestMessages("Hi", { rate: "+0%", pitch: "+0Hz", voice: "en-US-AnaNeural" }, now)[1].includes("<voice name='en-US-AnaNeural'>"), "ssml takes a chosen voice");
ok(isVoice("th-TH-NiwatNeural") && isVoice("en-US-EmmaMultilingualNeural") && isVoice("en-US-AvaMultilingualNeural") && isVoice("en-US-AndrewNeural") && isVoice("en-US-AnaNeural"), "known voices accepted");
ok(!isVoice("en-US-GuyNeural") && !isVoice("x'/><voice name='y") && !isVoice(5), "other voices refused");
ok(/Sec-MS-GEC=[0-9A-F]{16}-[0-9A-F]{64}&Sec-MS-GEC-Version=2-/.test(connectUrl(1765584000)), "connect url");
ok(connectHeaders().Origin === "chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold" && /^muid=[0-9A-F]{32};$/.test(connectHeaders().Cookie), "connect headers");

// frames
const frame = (head, body) => {
  const h = new TextEncoder().encode(head);
  const out = new Uint8Array(2 + h.length + body.length);
  out[0] = h.length >> 8;
  out[1] = h.length & 255;
  out.set(h, 2);
  out.set(body, 2 + h.length);
  return out;
};
const got = audioOf(frame("X-RequestId:x\r\nContent-Type:audio/mpeg\r\nPath:audio\r\n", new Uint8Array([0xff, 0xf3, 1])));
ok(got && got.length === 3 && got[0] === 0xff, "audio frame body");
ok(audioOf(frame("X-RequestId:x\r\nPath:audio\r\n", new Uint8Array())) === null, "empty end frame ignored");
ok(audioOf(frame("X-RequestId:x\r\nPath:audio.metadata\r\n", new Uint8Array([1]))) === null, "other paths ignored");
ok(isTurnEnd("X-RequestId:x\r\nContent-Type:application/json\r\nPath:turn.end\r\n\r\n{}") && !isTurnEnd("Path:turn.start\r\n\r\n{}"), "turn.end detection");

// gate and inputs
ok(needFor("/api/tts") === "member", "/api/tts needs a signed-in family member");
ok(RATE_RE.test("+10%") && RATE_RE.test("-50%") && !RATE_RE.test("+100%") && !RATE_RE.test("fast"), "rate format");
ok(PITCH_RE.test("+8Hz") && !PITCH_RE.test("8Hz"), "pitch format");
const long = Array.from({ length: 300 }, (_, i) => `คำ${i}`).join(" ");
const ps = pieces(long);
ok(ps.length > 1 && ps.every((p) => p.length <= 500) && ps.join(" ") === long, "long text split at spaces into ≤500-char pieces");

// game read-aloud follows the story: moods from words and punctuation, gentle clamped deltas, valid clip params
ok(gameTone("Yay! It works!", "en") === "hype" && gameTone("Try again, almost there!", "en") === "calm" && gameTone("It is dark in here...", "en") === "suspense" && gameTone("What is next?", "en") === "curious", "game moods from words, ! ? ...");
ok(gameTone("เย้! ทำได้แล้ว!", "th") === "hype" && gameTone("ลองใหม่อีกครั้งนะ", "th") === "calm" && gameTone("ระวังนะ มืดมาก", "th") === "suspense", "Thai game moods");
let gentle = true;
for (const t of ["hype", "excited", "curious", "suspense", "calm", "sad", "story", "normal"]) for (const l of ["en", "th"]) {
  const [r, h] = moodDelta(t, l);
  if (r < -15 || r > 10 || h < -6 || h > 10) gentle = false;
}
ok(gentle, "mood deltas stay within -15..+10 % and -6..+10 Hz");
const mixed = partClips(moodParts("Sprout Isle is dark... Nano says: you did it! Take your time.", "en"), "en");
ok(mixed.length === 3 && mixed.every((c) => RATE_RE.test(c.rate) && PITCH_RE.test(c.pitch) && isVoice(c.voice)) && new Set(mixed.map((c) => c.rate + c.pitch)).size === 3, "mood clips differ in rate/pitch (so cache keys differ) and validate");
ok(partClips(moodParts("เย้! ทำได้แล้ว!", "th"), "th", { rate: -8, pitch: 14 }).every((c) => RATE_RE.test(c.rate) && PITCH_RE.test(c.pitch) && c.voice === undefined), "Thai mood clips keep the default voice and validate");
ok(moodParts("Pi is 3.5 today. Nice!", "en").map((p) => p.text).join(" ") === "Pi is 3.5 today. Nice!", "decimals are not sentence ends");

if (process.argv.includes("--live")) {
  const { connectUrl: url } = await import("../src/lib/tts/edge-tts.ts");
  const audio = await new Promise((resolve) => {
    const ws = new WebSocket(url(Date.now() / 1000, "wss"), { headers: connectHeaders() });
    ws.binaryType = "arraybuffer";
    let bytes = 0;
    const t = setTimeout(() => (ws.close(), resolve(bytes)), 15000);
    ws.onopen = () => requestMessages("ทดสอบเสียง", { rate: "+0%", pitch: "+0Hz" }).forEach((m) => ws.send(m));
    ws.onmessage = (e) => {
      if (typeof e.data === "string") {
        if (isTurnEnd(e.data)) (clearTimeout(t), ws.close(), resolve(bytes));
      } else bytes += audioOf(new Uint8Array(e.data))?.length ?? 0;
    };
    ws.onerror = () => (clearTimeout(t), resolve(0));
  });
  ok(audio > 1000, `live service returned audio (${audio} bytes)`);
}

console.log(fails ? `✗ tts: ${fails} of ${n} checks failed` : `✓ tts: ${n} checks passed`);
process.exit(fails ? 1 : 0);
