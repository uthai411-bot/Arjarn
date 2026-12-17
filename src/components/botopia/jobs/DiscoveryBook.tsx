"use client";

// The Discovery Book: one page per solved case (like a monster collection book). Pages not found yet
// show a mystery "?" so there is always something left to discover.

import { JOBS } from "@/lib/botopia/jobs/jobs";
import { BOOK_GOAL } from "@/lib/botopia/jobs/badges";
import { bookPages, recOf, type JobsState } from "@/lib/botopia/jobs/state";
import { txt, type Tier } from "@/lib/botopia/jobs/types";
import { jt } from "@/lib/botopia/jobs/th";
import { tx, useGameLang } from "@/lib/botopia/lang";
import { Say } from "./bits";

export default function DiscoveryBook({ st, tier }: { st: JobsState; tier: Tier }) {
  const lang = useGameLang();
  const n = bookPages(st);
  const total = JOBS.reduce((t, j) => t + j.cases.length, 0);
  return (
    <div>
      <div className="mb-3 flex items-center gap-2 rounded-2xl bg-white p-3 shadow">
        <Say text={tx(lang, `สมุดการค้นพบของเธอมี ${n} จาก ${total} หน้า ไขเคสเพื่อหาเพิ่มนะ`, `Your Discovery Book has ${n} of ${total} pages. Solve cases to find more.`)} />
        <p className="font-extrabold text-[#1d2a36]">
          📖 {tx(lang, `เจอแล้ว ${n}/${total} หน้า`, `${n}/${total} pages found`)}
          {n < BOOK_GOAL ? tx(lang, ` · อีก ${BOOK_GOAL - n} หน้าจะได้เหรียญตรานักสะสมการค้นพบ`, ` · ${BOOK_GOAL - n} more for the Discovery Collector badge`) : ""}
        </p>
      </div>
      {JOBS.map((j) => (
        <section key={j.id} className="mb-4">
          <h3 className="mb-2 text-xl font-extrabold text-[#1d2a36]">
            {j.icon} {jt(lang, j.district)}
          </h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {j.cases.map((c) => {
              const got = recOf(st, c.id).done;
              const text = txt(c.discovery.text, tier);
              return got ? (
                <article key={c.id} className="flex flex-col rounded-2xl bg-[#fffdf5] p-3 shadow ring-1 ring-[#f0e2b6]">
                  <div className="flex items-center justify-between">
                    <span className="text-4xl" aria-hidden>
                      {c.discovery.icon}
                    </span>
                    <Say text={`${c.discovery.title}. ${text}`} />
                  </div>
                  <h4 className="mt-1 font-extrabold text-[#1d2a36]">{c.discovery.title}</h4>
                  <p className="text-sm font-bold text-[#5b6b7a]">{text}</p>
                  <p className="mt-auto pt-1 text-[11px] font-bold text-[#a08a4a]">
                    {tx(lang, "เคส", "Case")} {c.n}: {c.title}
                  </p>
                </article>
              ) : (
                <div key={c.id} className="flex min-h-36 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#d0c8a8] bg-white/50 p-3 text-center">
                  <span className="text-4xl text-[#c9bf9a]">?</span>
                  <span className="text-xs font-bold text-[#a09878]">{tx(lang, `ไขเคส ${c.n} เพื่อหาหน้านี้`, `Solve case ${c.n} to find this page`)}</span>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
