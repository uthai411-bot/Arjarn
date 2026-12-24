"use client";

// /school/english-placement: the English level check (design E4). Adaptive staircase over a bank of about 120 items
// (public/school/en-placement.json), 14 items at most, no timer, no stars, no Bits: nothing to chase or to fake.
// The learner can skip ("I haven't learned this yet") and stop for now (the answers are kept on this device).
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { LADDER } from "@/lib/school/catalog";
import { allTopics, loadCourse, loadIndex, isCorrect, type Answer } from "@/lib/school/content";
import { thaiHelpFor } from "@/lib/school/english";
import {
  type BankItem,
  type PlacementState,
  type Self,
  VERSION,
  type StartTable,
  begin,
  done as isDone,
  estimate,
  pick,
  record,
  skippedLevels,
  startBand,
  startLevel,
  wantsThaiAll,
} from "@/lib/school/placement";
import { savePlacement } from "@/lib/school/progress";
import { tx } from "@/lib/i18n";
import { storageKey } from "@/lib/mode";
import type { Question } from "@/lib/school/types";
import { AnswerInput, LadderContext, QuestionBody, Solution } from "./QuestionCard";
import { Page, Rich, ThaiHelpScope, NoProfile, useSchool } from "./shared";

interface Item extends BankItem {
  q: Question;
}
interface Bank {
  bands: { band: number; cefr: string; label: string; labelTh: string }[];
  start: StartTable;
  items: Item[];
}

const DRAFT = (id: string) => storageKey(`ajarn.english.placementDraft.${id}`);
const STAGES = [
  { upTo: 1, en: "Pre-A1 Hello", th: "Pre-A1 สวัสดี" },
  { upTo: 4, en: "A1 Traveller", th: "A1 นักเดินทาง" },
  { upTo: 6, en: "A2 Explorer", th: "A2 นักสำรวจ" },
  { upTo: 8, en: "B1 Speaker", th: "B1 นักพูด" },
  { upTo: 9, en: "B2 Fluent", th: "B2 คล่องแคล่ว" },
];
const stageOf = (band: number) => STAGES.find((s) => band <= s.upTo)!;

export default function PlacementView() {
  const { profile, rec, ready, reload, lang: ui } = useSchool();
  const router = useRouter();
  const [bank, setBank] = useState<Bank | null | undefined>(undefined);
  const [self, setSelf] = useState<Self | null>(null);
  const [st, setSt] = useState<PlacementState | null>(null);
  const [item, setItem] = useState<Item | null>(null);
  const [value, setValue] = useState<Answer>(null);
  const [shown, setShown] = useState<null | boolean>(null); // null = answering; true/false = was it right
  const [draft, setDraft] = useState<{ self: Self; st: PlacementState } | null>(null);
  const [mic, setMic] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/school/en-placement.json")
      .then((r) => (r.ok ? (r.json() as Promise<Bank>) : null))
      .catch(() => null)
      .then(setBank);
  }, []);
  useEffect(() => {
    if (!profile) return;
    try {
      const raw = window.localStorage.getItem(DRAFT(profile.id));
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setDraft(JSON.parse(raw));
    } catch {
      /* no draft */
    }
  }, [profile]);

  const seen = useMemo(() => rec.placement?.seen ?? [], [rec.placement]);
  if (!ready) return null;
  if (!profile) return <NoProfile />;
  const T = (th: string, en: string) => tx(ui, th, en);
  const help = thaiHelpFor(profile, rec, "en-pre");
  const back = "/english";

  const next = (s: PlacementState, who: Self) => {
    if (!bank) return;
    if (isDone(s)) {
      setSt(s);
      setItem(null);
      return;
    }
    const it = pick(bank.items, s, seen);
    setSelf(who);
    setSt(s);
    setValue(null);
    setShown(null);
    if (!it) {
      setItem(null);
      return;
    }
    setItem(it);
  };
  const saveDraft = (s: PlacementState, who: Self) => {
    try {
      window.localStorage.setItem(DRAFT(profile.id), JSON.stringify({ self: who, st: s }));
    } catch {
      /* not saved */
    }
  };
  const clearDraft = () => {
    try {
      window.localStorage.removeItem(DRAFT(profile.id));
    } catch {
      /* ignore */
    }
  };

  const shell = (children: React.ReactNode) => (
    <Page back={back} backLabel={T("กลับ", "Back")} kicker="Sky Bus English" title={T("ตรวจระดับภาษาอังกฤษ", "English level check")}>
      <ThaiHelpScope mode={help}>
        <LadderContext.Provider value={{ ui, mic, micOff: () => setMic(false) }}>{children}</LadderContext.Provider>
      </ThaiHelpScope>
    </Page>
  );

  if (bank === undefined) return shell(<p className="p-6 text-center text-muted">{T("กำลังโหลด…", "Loading…")}</p>);
  if (bank === null) return shell(<p className="rounded-3xl bg-white p-6 text-center font-bold text-navy shadow-sm">{T("แบบวัดระดับยังไม่พร้อม ลองเริ่มจากด่านแรกได้เลย", "The level check is not ready yet. You can start at the first level.")}</p>);

  // ---- intro: how much English do you know? ----
  if (!st) {
    const ASK: { id: Self; emoji: string; th: string; en: string }[] = [
      { id: "never", emoji: "🌱", th: "ยังไม่เคยเรียนเลย", en: "Never learned" },
      { id: "little", emoji: "🌿", th: "รู้นิดหน่อย", en: "A little" },
      { id: "some", emoji: "🌳", th: "รู้พอสมควร", en: "Some" },
      { id: "lot", emoji: "🌲", th: "รู้เยอะ", en: "A lot" },
    ];
    return shell(
      <section className="rounded-3xl bg-white p-5 shadow-sm">
        <p className="text-lg font-extrabold text-navy">{T("คุณรู้ภาษาอังกฤษแค่ไหน?", "How much English do you know?")}</p>
        <p className="mt-1 text-sm text-muted">{T("ตอบตามจริงได้เลย ไม่มีผิดไม่มีถูก ข้อไหนยังไม่เคยเรียนกดข้ามได้", "Answer honestly. There is no pass or fail. Skip anything you have not learned yet.")}</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {ASK.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => next(begin(a.id), a.id)}
              className="flex min-h-24 flex-col items-center justify-center rounded-2xl bg-[#eef0fb] p-3 text-lg font-extrabold text-navy active:scale-95"
            >
              <span className="text-3xl" aria-hidden>{a.emoji}</span>
              {T(a.th, a.en)}
            </button>
          ))}
        </div>
        {draft && (
          <button type="button" onClick={() => next(draft.st, draft.self)} className="mt-4 min-h-14 w-full rounded-2xl bg-purple px-5 text-lg font-extrabold text-white">
            {T("ทำต่อจากที่ค้างไว้", "Continue where I stopped")} ({draft.st.asked.length})
          </button>
        )}
      </section>,
    );
  }

  // ---- result ----
  if (!item) {
    const est = estimate(st);
    const sb = startBand(est);
    return shell(
      <ResultCard
        bank={bank}
        est={est}
        sb={sb}
        ui={ui}
        saving={saving}
        onStart={async (band) => {
          setSaving(true);
          const idx = await loadIndex();
          const ready = LADDER.filter((c) => idx.courses[c.id]);
          const loaded = await Promise.all(ready.map(async (c) => ({ id: c.id, content: await loadCourse(c.id) })));
          const courses = loaded.filter((x) => x.content).map((x) => ({ id: x.id, topics: allTopics(x.content!).map((t) => t.id), firstOfLastUnit: x.content!.units[x.content!.units.length - 1].topics[0].id }));
          let start = startLevel(bank.start, band);
          if (!courses.find((c) => c.id === start.course)) {
            // that stage is not written yet: start at the last unit of the highest stage that exists
            const top = courses[courses.length - 1];
            if (top) start = { course: top.id, topic: top.firstOfLastUnit };
          }
          const skipped = skippedLevels(courses, start);
          savePlacement({ band: est, at: new Date().toISOString(), version: VERSION, seen: st.asked.map((a) => a.id), start, self: self ?? undefined, thaiAll: wantsThaiAll(profile.age, est) || undefined }, skipped);
          clearDraft();
          reload();
          router.push(`/school/${start.course}/play#${start.topic}`);
        }}
        onAgain={() => {
          clearDraft();
          setSt(null);
          setSelf(null);
        }}
      />,
    );
  }

  // ---- one question ----
  const n = st.asked.length;
  const answer = (outcome: "right" | "wrong" | "skip") => {
    const s = record(st, item, outcome);
    saveDraft(s, self ?? "never");
    next(s, self ?? "never");
  };
  const check = () => {
    if (value === null || value === "") return;
    setShown(isCorrect(item.q, value));
  };
  return shell(
    <section className="rounded-3xl bg-white p-5 shadow-sm">
      <p className="text-sm font-bold text-muted">
        {T("ข้อ", "Question")} {n + 1} {T("(ไม่เกิน 14 ข้อ)", "(14 at most)")}
      </p>
      <div className="mt-2" key={item.id}>
        <QuestionBody q={item.q} lang="en" />
        <AnswerInput q={item.q} value={value} onChange={setValue} locked={shown !== null} lang="en" ui={ui} onEnter={check} />
        {shown !== null && (
          <div className={`mt-4 rounded-2xl p-4 ${shown ? "bg-[#e6f7ec] text-[#1f7a43]" : "bg-[#eef0fb] text-navy"}`}>
            <p className="font-extrabold">{shown ? T("ใช่แล้ว! 🎉", "Yes! 🎉") : T("ไม่เป็นไร เดี๋ยวเราจะได้เรียนข้อนี้", "That's fine. We'll learn this one together.")}</p>
            {!shown && <Solution q={item.q} lang="en" ui={ui} />}
          </div>
        )}
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {shown === null ? (
          <>
            <button type="button" onClick={check} disabled={value === null || value === ""} className="min-h-14 rounded-2xl bg-purple px-7 text-lg font-extrabold text-white disabled:opacity-40">
              {T("ตรวจคำตอบ", "Check")}
            </button>
            <button type="button" onClick={() => answer("skip")} className="min-h-14 rounded-2xl bg-white px-5 font-bold text-navy shadow-sm ring-2 ring-[#e2e5ee]">
              {T("ยังไม่เคยเรียน ข้าม", "I haven't learned this yet")}
            </button>
          </>
        ) : (
          <button type="button" onClick={() => answer(shown ? "right" : "wrong")} className="min-h-14 rounded-2xl bg-navy px-7 text-lg font-extrabold text-white">
            {T("ข้อต่อไป", "Next")} →
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            saveDraft(st, self ?? "never");
            router.push(back);
          }}
          className="min-h-14 rounded-2xl px-4 font-bold text-muted underline"
        >
          {T("พักก่อน เก็บคำตอบไว้", "Stop for now")}
        </button>
      </div>
    </section>,
  );
}

function ResultCard({ bank, est, sb, ui, onStart, onAgain, saving }: { bank: Bank; est: number; sb: number; ui: "th" | "en"; onStart: (band: number) => void; onAgain: () => void; saving: boolean }) {
  const T = (th: string, en: string) => tx(ui, th, en);
  const stage = stageOf(est);
  const meta = bank.bands.find((b) => b.band === est);
  const easier = Math.max(0, sb - 1);
  return (
    <section className="rounded-3xl bg-white p-5 text-center shadow-sm">
      <p className="text-5xl" aria-hidden>🚌</p>
      <p className="mt-2 text-xl font-extrabold text-navy">{T(`ระดับของคุณตอนนี้: ${stage.th}`, `Your level now: ${stage.en}`)}</p>
      {meta && <p className="mt-1 text-sm text-muted">{T(meta.labelTh, meta.label)}</p>}
      <p className="mt-3 text-navy">{T("เราจะเริ่มให้ง่ายกว่าระดับของคุณนิดหนึ่ง เพื่อให้ด่านแรกรู้สึกสบาย ด่านก่อนหน้านั้นนับว่าผ่านแล้ว (ไม่มีดาว) ด่านที่เคยเล่นแล้วจะไม่หายไป", "We start a little below your level so the first level feels easy. Earlier levels count as done (without stars). Levels you already played never disappear.")}</p>
      <div className="mt-4 flex flex-col gap-2">
        <button type="button" disabled={saving} onClick={() => onStart(sb)} className="min-h-14 rounded-2xl bg-purple px-6 text-lg font-extrabold text-white disabled:opacity-50">
          {T("เริ่มตรงนี้", "Start here")}
        </button>
        {easier !== sb && (
          <button type="button" disabled={saving} onClick={() => onStart(easier)} className="min-h-14 rounded-2xl bg-white px-6 font-bold text-navy shadow-sm ring-2 ring-[#e2e5ee] disabled:opacity-50">
            {T("เริ่มง่ายกว่านี้อีกขั้น", "Start a step easier")}
          </button>
        )}
        <button type="button" onClick={onAgain} className="min-h-11 font-bold text-muted underline">
          {T("ทำแบบวัดระดับใหม่", "Take the check again")}
        </button>
      </div>
      <p className="mt-3 text-xs text-muted"><Rich text={T("ผลนี้เป็นเพียงการประมาณ ไม่ใช่ใบรับรอง", "This is only an estimate, not a certificate.")} lang="en" /></p>
    </section>
  );
}
