"use client";

// Picture mode of the sort and train labs for Little Bots (Basket Barn, Teach-a-Bot Orchard):
// items are big pictures, features are 0/1 icons ("🔴 red"), numbers are dots, and the result is
// read aloud. Same data and scoring as the grown-up labs (labs.ts), so the verifier proves both.

import { useMemo, useState } from "react";
import type { Pt, SortLevelDef, SortRule, TrainLevelDef } from "@/lib/botopia/levels";
import { knnPredict, knnScore, sortItem, sortScore } from "@/lib/botopia/labs";
import { pic } from "@/lib/botopia/little";
import { sayAloud } from "@/lib/botopia/voice";
import { tx, useGameLang, type Lang } from "@/lib/botopia/lang";
import type { LabProps } from "./Labs";
import { HearButton } from "./Little";

const big = "flex min-h-14 items-center justify-center gap-1 rounded-2xl px-3 font-extrabold shadow active:translate-y-0.5 disabled:opacity-40";
const goBtn = "min-h-14 w-full rounded-2xl bg-[#43c463] px-4 text-xl font-extrabold text-white shadow-[0_4px_0_#2c8c45] active:translate-y-0.5";

/** One dot per item: green = right, orange = not yet. */
function ScoreDots({ right, total }: { right: number; total: number }) {
  const lang = useGameLang();
  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl bg-white p-3 shadow" role="status" aria-label={tx(lang, `ถูก ${right} จาก ${total}`, `${right} of ${total} right`)}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className="h-5 w-5 rounded-full" style={{ background: i < right ? "#43c463" : "#ffb020" }} />
      ))}
      <span className="ml-2 text-2xl" aria-hidden>
        {right === total ? "🎉" : "🤔"}
      </span>
    </div>
  );
}

const feedback = (lang: Lang, right: number, total: number) =>
  right === total
    ? tx(lang, `ถูกทั้ง ${total} ข้อเลย!`, `All ${total} are right!`)
    : tx(lang, `ถูก ${right} จาก ${total} ดูอันที่มีเครื่องหมายคำถาม แล้วลองใหม่นะ!`, `${right} of ${total} are right. Look at the ones with a question mark, and try again!`);

// ---------------------------------------------------------------- Basket Barn (sort)

export function LittleSortLab({ level, onWin }: LabProps<SortLevelDef>) {
  const lang = useGameLang();
  const init = level.starter ?? { rules: [], otherwise: level.baskets[0].id };
  const [rules, setRules] = useState<SortRule[]>(init.rules.map((r) => ({ ...r })));
  const [otherwise, setOtherwise] = useState(init.otherwise);
  const [done, setDone] = useState(false);
  const basket = (id: string) => level.baskets.find((b) => b.id === id)!;
  const next = <T,>(list: T[], v: T) => list[(list.indexOf(v) + 1) % list.length];
  const has = (r: SortRule) => r.op === ">";

  const edit = (fn: (r: SortRule[]) => SortRule[]) => {
    setRules((r) => fn(r.map((x) => ({ ...x }))));
    setDone(false);
  };

  const sort = () => {
    const s = sortScore(level.items, { rules, otherwise });
    setDone(true);
    sayAloud(feedback(lang, s.right, level.items.length));
    if (s.acc >= level.target) onWin(rules.length <= level.maxRules, Math.round(s.acc * 100));
  };
  const score = done ? sortScore(level.items, { rules, otherwise }) : null;

  const basketBtn = (id: string, set: (b: string) => void) => {
    const b = basket(id);
    return (
      <button type="button" onClick={() => set(next(level.baskets.map((x) => x.id), id))} className={`${big} bg-[#fff8e6] text-3xl text-[#1d2a36]`} aria-label={tx(lang, `ตะกร้า: ${b.label} แตะเพื่อเปลี่ยน`, `Basket: ${b.label}. Tap to change`)}>
        {b.emoji}
      </button>
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl font-extrabold text-[#1d2a36]">🧺 {tx(lang, "กฎการแยก", "Sorting rules")}</h2>
        <HearButton text={level.mission} label={tx(lang, "ภารกิจ", "Mission")} />
      </div>

      {rules.map((r, i) => {
        const f = level.features.find((x) => x.id === r.feat) ?? level.features[0];
        const { icon, word } = pic(f.label);
        return (
          <div key={i} className="flex flex-wrap items-center gap-2 rounded-2xl bg-white p-2 shadow-sm">
            <span className="text-lg font-extrabold text-[#0b7285]">{tx(lang, "ถ้า", "If")}</span>
            <button
              type="button"
              onClick={() => {
                sayAloud(pic(next(level.features, f).label).word);
                edit((rs) => ((rs[i].feat = next(level.features, f).id), rs));
              }}
              className={`${big} bg-[#e8f7fa] text-[#1d2a36]`}
              aria-label={tx(lang, `ดูที่: ${word} แตะเพื่อเปลี่ยน`, `Looks at: ${word}. Tap to change`)}
            >
              <span className="text-3xl">{icon}</span>
            </button>
            <button
              type="button"
              onClick={() => edit((rs) => (has(rs[i]) ? ((rs[i].op = "<"), (rs[i].val = 1)) : ((rs[i].op = ">"), (rs[i].val = 0)), rs))}
              className={`${big} text-2xl ${has(r) ? "bg-[#e7f7ea]" : "bg-[#fff0f0]"}`}
              aria-label={has(r) ? tx(lang, `เป็น ${word} แตะเพื่อเลือกไม่เป็น ${word}`, `Is ${word}. Tap for not ${word}`) : tx(lang, `ไม่เป็น ${word} แตะเพื่อเลือกเป็น ${word}`, `Is not ${word}. Tap for ${word}`)}
            >
              {has(r) ? "✅" : "🚫"}
            </button>
            <span className="text-2xl" aria-hidden>
              ➡️
            </span>
            {basketBtn(r.basket, (b) => edit((rs) => ((rs[i].basket = b), rs)))}
            <button type="button" onClick={() => edit((rs) => rs.filter((_, j) => j !== i))} className={`${big} ml-auto bg-[#eef2f6] text-xl`} aria-label={tx(lang, "ลบกฎนี้", "Remove this rule")}>
              🗑️
            </button>
          </div>
        );
      })}
      {rules.length < 3 && (
        <button
          type="button"
          onClick={() => edit((rs) => [...rs, { feat: level.features[0].id, op: ">", val: 0, basket: level.baskets[0].id }])}
          className="min-h-14 rounded-2xl border-4 border-dashed border-[#16a2b8] text-lg font-extrabold text-[#0b7285]"
        >
          + {tx(lang, "กฎ", "Rule")}
        </button>
      )}
      <div className="flex items-center gap-2 rounded-2xl bg-white p-2 shadow-sm">
        <span className="text-lg font-extrabold text-[#6b7a88]">{tx(lang, "ไม่งั้น", "Else")}</span>
        <span className="text-2xl" aria-hidden>
          ➡️
        </span>
        {basketBtn(otherwise, (b) => {
          setOtherwise(b);
          setDone(false);
        })}
      </div>

      <button type="button" onClick={sort} className={goBtn}>
        ▶ {tx(lang, "แยกเลย!", "Sort!")}
      </button>
      {score && <ScoreDots right={score.right} total={level.items.length} />}

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4" aria-label={tx(lang, "สิ่งที่ต้องแยก", "Things to sort")}>
        {level.items.map((it, i) => {
          const got = score ? sortItem(it, { rules, otherwise }) : null;
          const ok = got === it.truth;
          return (
            <button
              type="button"
              key={i}
              onClick={() => sayAloud(it.name)}
              className={`relative flex min-h-24 flex-col items-center justify-center rounded-2xl border-4 bg-white p-1 ${got === null ? "border-[#e3e9ef]" : ok ? "border-[#43c463]" : "border-[#ffb020]"}`}
              aria-label={`${it.name}${got === null ? "" : ok ? tx(lang, ", ตะกร้าถูก", ", right basket") : tx(lang, ", ตะกร้าไม่ถูก", ", wrong basket")}`}
            >
              <span className="text-4xl leading-none">{it.emoji}</span>
              <span className="mt-1 flex gap-0.5 text-sm" aria-hidden>
                {level.features.filter((f) => it.f[f.id] === 1).map((f) => pic(f.label).icon)}
              </span>
              {got !== null && (
                <span className="absolute -right-1 -top-2 rounded-full bg-white px-1 text-xl shadow" aria-hidden>
                  {basket(got).emoji}
                  {!ok && "❓"}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Teach-a-Bot Orchard (train)

export function LittleTrainLab({ level, onWin }: LabProps<TrainLevelDef>) {
  const lang = useGameLang();
  const [cls, setCls] = useState(level.classes[0].id);
  const [base, setBase] = useState<Pt[]>(level.start.map((p) => ({ ...p })));
  const [added, setAdded] = useState<Pt[]>([]);
  const [tested, setTested] = useState(false);
  const all = useMemo(() => [...base, ...added], [base, added]);
  const group = (c: string) => level.classes.find((x) => x.id === c) ?? level.classes[0];
  const S = 300;
  const px = (v: number) => (v / 10) * S;
  const xs = pic(level.axes.x);
  const ys = pic(level.axes.y);

  const shade = useMemo(() => {
    const cells: Array<{ x: number; y: number; c: string | null }> = [];
    for (let x = 0; x < 10; x++) for (let y = 0; y < 10; y++) cells.push({ x, y, c: knnPredict({ x: x + 0.5, y: y + 0.5 }, all, level.k) });
    return cells;
  }, [all, level.k]);

  const tap = (e: React.MouseEvent<SVGGElement>) => {
    const m = e.currentTarget.ownerSVGElement?.getScreenCTM();
    if (!m) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const x = Math.round((pt.x / S) * 10);
    const y = Math.round((1 - pt.y / S) * 10);
    if (x < 0 || x > 10 || y < 0 || y > 10) return;
    const at = (p: Pt) => p.x === x && p.y === y;
    setTested(false);
    const own = added.findIndex(at);
    if (own >= 0) return setAdded((a) => a.filter((_, i) => i !== own));
    const b = base.findIndex(at);
    if (b >= 0) {
      if (!level.canRelabel) return sayAloud(tx(lang, "อันนี้ของนาโน วางของเธอที่อื่นนะ!", "That one is Nano's. Put yours in another place!"));
      const ids = level.classes.map((c) => c.id);
      return setBase((bs) => bs.map((p, i) => (i === b ? { ...p, c: ids[(ids.indexOf(p.c) + 1) % ids.length] } : p)));
    }
    sayAloud(pic(group(cls).label).word);
    setAdded((a) => [...a, { x, y, c: cls }]);
  };

  const test = () => {
    const t = knnScore(level.test, all, level.k);
    const exam = level.exam ? knnScore(level.exam, all, level.k).acc : undefined;
    setTested(true);
    // same goal and score as the grown-up lab: the secret exam counts too
    if (t.acc >= level.target && (exam === undefined || exam >= level.target)) {
      sayAloud(feedback(lang, t.right, level.test.length));
      onWin(added.length <= level.maxAdd, Math.round((exam ?? t.acc) * 100));
    } else if (t.acc >= level.target) sayAloud(tx(lang, "เก่งมาก! แต่นาโนยังสับสนข้อสอบลับอยู่ ลองเพิ่มตัวอย่างอีกนะ!", "Good! But Nano still mixes up some secret ones. Add more examples!"));
    else sayAloud(feedback(lang, t.right, level.test.length));
  };
  const result = tested ? knnScore(level.test, all, level.k) : null;
  const secret = tested && level.exam ? knnScore(level.exam, all, level.k) : null;

  const emoji = (p: Pt, r: number, mine: boolean) => (
    <g>
      <circle cx={px(p.x)} cy={S - px(p.y)} r={r} fill="white" stroke={mine ? group(p.c).color : "#1d2a36"} strokeWidth={mine ? 3.5 : 1.5} />
      <text x={px(p.x)} y={S - px(p.y) + r * 0.38} fontSize={r * 1.15} textAnchor="middle">
        {pic(group(p.c).label).icon}
      </text>
    </g>
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl font-extrabold text-[#1d2a36]">🍎 {tx(lang, "สอนนาโน", "Teach Nano")}</h2>
        <HearButton text={level.mission} label={tx(lang, "ภารกิจ", "Mission")} />
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label={tx(lang, "เลือกชนิดที่จะเพิ่ม", "Which kind you add")}>
        {level.classes.map((c) => {
          const { icon, word } = pic(c.label);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setCls(c.id);
                sayAloud(word);
              }}
              aria-pressed={cls === c.id}
              className={`${big} text-lg ${cls === c.id ? "bg-[#1d2a36] text-white ring-4 ring-[#ffd23f]" : "bg-white text-[#1d2a36]"}`}
            >
              <span className="text-3xl">{icon}</span>
              {word}
            </button>
          );
        })}
        <span className="flex items-center rounded-2xl bg-white px-3 text-sm font-extrabold text-[#6b7a88]" aria-label={tx(lang, `เธอเพิ่มแล้ว ${added.length}`, `You added ${added.length}`)}>
          ➕ {Array.from({ length: added.length }, () => "●").join("") || "0"}
        </span>
      </div>
      <div className="rounded-2xl bg-white p-2 shadow-inner">
        <svg viewBox={`-34 -30 ${S + 64} ${S + 64}`} className="w-full touch-manipulation" role="img" aria-label={tx(lang, `แตะเพื่อเพิ่ม ${pic(group(cls).label).word} แนวนอน: ${xs.word} แนวตั้ง: ${ys.word}`, `Tap to add a ${pic(group(cls).label).word}. Across: ${xs.word}. Up: ${ys.word}.`)}>
          <g onClick={tap} style={{ cursor: "pointer" }}>
            <rect x={-15} y={-15} width={S + 30} height={S + 30} fill="#f7f9fb" />
            {shade.map((c, i) => (c.c ? <rect key={i} x={px(c.x)} y={S - px(c.y + 1)} width={px(1)} height={px(1)} fill={group(c.c).color} opacity={0.2} /> : null))}
            {Array.from({ length: 11 }, (_, v) => (
              <g key={v}>
                <line x1={px(v)} y1={0} x2={px(v)} y2={S} stroke="#e3e9ef" />
                <line x1={0} y1={S - px(v)} x2={S} y2={S - px(v)} stroke="#e3e9ef" />
              </g>
            ))}
            {result?.results.map((r, i) => (
              <g key={`t${i}`} opacity={0.85}>
                {emoji(r.p, 10, false)}
                <text x={px(r.p.x) + 10} y={S - px(r.p.y) - 8} fontSize={12}>
                  {r.got === r.p.c ? "✅" : "❓"}
                </text>
              </g>
            ))}
            {base.map((p, i) => (
              <g key={`b${i}`}>{emoji(p, 14, false)}</g>
            ))}
            {added.map((p, i) => (
              <g key={`a${i}`}>{emoji(p, 14, true)}</g>
            ))}
          </g>
          <text x={S / 2} y={S + 28} fontSize={16} textAnchor="middle" fontWeight={800} fill="#1d2a36">
            {xs.icon} {xs.word} →
          </text>
          <text x={-22} y={S / 2} fontSize={16} textAnchor="middle" fontWeight={800} fill="#1d2a36" transform={`rotate(-90 -22 ${S / 2})`}>
            {ys.icon} {ys.word} →
          </text>
        </svg>
      </div>
      <button type="button" onClick={test} className={goBtn}>
        🔍 {tx(lang, "ทดสอบนาโน", "Test Nano")}
      </button>
      {result && <ScoreDots right={result.right} total={level.test.length} />}
      {secret && (
        <div className="flex items-center justify-center gap-2">
          <span className="text-2xl" aria-hidden>
            🔒
          </span>
          <ScoreDots right={secret.right} total={secret.results.length} />
        </div>
      )}
    </div>
  );
}
