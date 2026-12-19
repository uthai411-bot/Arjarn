// Shared helpers for the g4-math Round 2/3/4 generators (never run on import).
import { NAMES, choice as choice0, num, word, rng } from "./lib.mjs";
export { num, word, rng };
export { lineSvg, lSvg, barSvg } from "./g3-math-r4-lib.mjs";

/** 3 or 4 options (null = try again). */
export const choice = (...a) => {
  const q = choice0(...a);
  return q.options.length >= 3 ? q : null;
};
/** Exam style: exactly 4 options. */
export const choice4 = (...a) => {
  const q = choice0(...a);
  return q.options.length === 4 ? q : null;
};
export const c = (n) => (Math.abs(n) >= 1000 ? Math.abs(n).toLocaleString("en-US") : String(Math.abs(n)));
export const sn = (n) => (n < 0 ? "−" : "") + c(n);
export const cnt = (k, w) => `${k} ${w}${k === 1 ? "" : "s"}`;
export const two = (r) => r.shuffle(NAMES).slice(0, 2);
export const nm = (r) => r.pick(NAMES);
export const rnd = (n, p) => Math.round(n / p) * p;
export const fx = (a, b) => `[[${a}/${b}]]`;
export const mx = (w, a, b) => `[[${w} ${a}/${b}]]`;
export const baht = (n) => `฿${c(n)}`;
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const lcm = (a, b) => (a * b) / gcd(a, b);
export const factorsOf = (n) => { const f = []; for (let i = 1; i <= n; i++) if (n % i === 0) f.push(i); return f; };
export const isPrime = (n) => n > 1 && factorsOf(n).length === 2;
export const sgn = (a, b) => (a < b ? "<" : a > b ? ">" : "=");
export const dig = (n) => String(n).split("").map(Number);

/** A round is a list of templates, easiest first; each template gets about an equal share of the 20 questions. */
export const T = (...fns) => {
  const ts = fns.map((f) => (r) => {
    for (let k = 0; k < 900; k++) {
      let q;
      try { q = f(r); } catch (e) { throw new Error(`template error: ${e.message}\n${f}`); }
      if (q) return q;
    }
    throw new Error("template failed: " + f);
  });
  let i = 0;
  return (r) => ts[Math.min(ts.length - 1, Math.floor((i++ * ts.length) / 20))](r);
};

// ---- fractions ----
export const fr = (n, d) => { const g = gcd(n, d); return [n / g, d / g]; };
export const fstr = (n, d) => { const [a, b] = fr(n, d); return b === 1 ? String(a) : `${a}/${b}`; };
export const fpy = (n, d) => `Fraction(${n},${d})`;
/** Typed answer text for n/d: "2 1/2", "3", "3/4". */
export const mstr = (n, d) => { const [a, b] = fr(n, d); const w = Math.floor(a / b), rem = a % b; return rem === 0 ? String(w) : w === 0 ? `${rem}/${b}` : `${w} ${rem}/${b}`; };
/** Inline-text form (stacked fractions). */
export const mtxt = (n, d) => { const [a, b] = fr(n, d); const w = Math.floor(a / b), rem = a % b; return rem === 0 ? String(w) : w === 0 ? fx(rem, b) : mx(w, rem, b); };
/** Number question whose answer is the fraction n/d (equivalent forms accepted). */
export const numF = (stem, n, d, hint, sol, extra = {}) => num(stem, mstr(n, d), fpy(n, d), hint, sol, extra);

// ---- numbers in words (to 999,999) ----
const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENSW = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const w99 = (n) => (n < 20 ? ONES[n] : TENSW[Math.floor(n / 10)] + (n % 10 ? "-" + ONES[n % 10] : ""));
const w999 = (n) => {
  const h = Math.floor(n / 100), rest = n % 100;
  return (h ? `${ONES[h]} hundred` : "") + (h && rest ? " and " : "") + (rest ? w99(rest) : "");
};
export const wN = (n) => {
  const th = Math.floor(n / 1000), rest = n % 1000;
  if (!th) return w999(rest);
  return `${w999(th)} thousand` + (rest ? (rest < 100 ? " and " : ", ") + w999(rest) : "");
};
export const swapDig = (n, i, j) => { const s = String(n).split(""); [s[i], s[j]] = [s[j], s[i]]; return Number(s.join("")); };
export const dig6 = (r) => { for (;;) { const n = r.int(100000, 999999); if (new Set(String(n)).size === 6 && !String(n).includes("0")) return n; } };

// ---- Roman numerals ----
export const ROM = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
export const rom = (n) => { let s = ""; for (const [v, t] of ROM) while (n >= v) { s += t; n -= v; } return s; };

// ---- time ----
export const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
