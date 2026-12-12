"use client";

// Parent area → Account → Membership. Only rendered when membership is switched on (MEMBERSHIP_ENABLED).
// Current plan, renewal date, change plan, cancel (one clear button), receipts placeholder. Buying,
// changing and cancelling all ask for the parent's password again (shared tablets). Children never see
// this or any price. No countdowns, no pressure. See docs/membership.md.

import { useCallback, useEffect, useState } from "react";
import type { Language } from "@/types";
import { api, errorText, type MeMembership } from "@/lib/account/client";
import { refreshMe } from "@/lib/account/session";
import type { PlanId } from "@/lib/account/plans";
import { Modal, Small, tx } from "./ui";

interface PlanView {
  id: PlanId;
  name: { en: string; th: string };
  priceTHB: number | null;
  pricePlaceholder: boolean;
  interval: "month" | "year" | null;
  maxChildren: number;
  aiTutorDailyPerChild: number;
  trialDays: number;
}
interface Billing {
  enabled: boolean;
  provider: string | null;
  testProvider: boolean;
  plans: PlanView[];
  free: { maxChildren: number; aiTutorDailyPerChild: number };
  current: MeMembership;
  trialAvailable: boolean;
  history: { at: number; plan: string; status: string; source: string | null; why: string }[];
  receipts: unknown[];
}

const PAYING = ["trialing", "active", "past_due", "grace"];

export function dateText(ms: number | null | undefined, lang: Language): string {
  if (!ms) return "";
  return new Date(ms).toLocaleDateString(lang === "th" ? "th-TH" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
}

function statusText(m: MeMembership, lang: Language): string {
  const end = dateText(m.periodEnd, lang);
  switch (m.status) {
    case "trialing":
      return tx(lang, `ช่วงทดลองใช้ฟรี ถึง ${dateText(m.trialEnd, lang)}`, `Free trial until ${dateText(m.trialEnd, lang)}`);
    case "active":
      return m.periodEnd ? tx(lang, `ต่ออายุวันที่ ${end}`, `Renews on ${end}`) : tx(lang, "ใช้งานอยู่ ไม่มีวันหมดอายุ", "Active, no end date");
    case "past_due":
      return tx(lang, `การชำระเงินครั้งล่าสุดไม่สำเร็จ ทุกอย่างยังเปิดอยู่ ระบบจะลองใหม่`, `The last payment didn't go through. Everything stays open while it is tried again.`);
    case "grace":
      return tx(lang, "ยังเปิดใช้ได้อีกไม่กี่วันระหว่างรอการชำระเงิน", "Still open for a few days while the payment is sorted out.");
    case "canceled":
      return tx(lang, `ยกเลิกแล้ว ใช้ได้ถึง ${end} จะไม่มีการเรียกเก็บเงินอีก`, `Cancelled. Everything stays open until ${end}; nothing more will be charged.`);
    case "expired":
      return tx(lang, "สมาชิกสิ้นสุดแล้ว ตอนนี้ใช้แผนฟรี ความคืบหน้าทั้งหมดยังอยู่", "Membership has ended; you're on the free plan. All progress is kept.");
    default:
      return tx(lang, "แผนฟรี", "Free plan");
  }
}

function priceText(p: PlanView, lang: Language): string {
  if (p.priceTHB === null) return tx(lang, "ยังไม่กำหนดราคา", "Price not set");
  const per = p.interval === "year" ? tx(lang, "ปี", "year") : tx(lang, "เดือน", "month");
  return `฿${p.priceTHB.toLocaleString("en")} / ${per}`;
}

export default function MembershipCard({ lang, askKey, onChanged }: { lang: Language; askKey: (why: string) => Promise<string | null>; onChanged: () => void }) {
  const [info, setInfo] = useState<Billing | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [fakeCheckout, setFakeCheckout] = useState<string | null>(null);

  const load = useCallback(async () => {
    const r = await api<Billing>("GET", "billing");
    if (r.ok) setInfo(r);
    else setErr(errorText(r, lang));
  }, [lang]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    // back from the (fake) checkout page: /parent/?fake_checkout=<id>
    const id = new URLSearchParams(window.location.search).get("fake_checkout");
    if (id) setFakeCheckout(id);
  }, [load]);

  const changed = async () => {
    await refreshMe();
    await load();
    onChanged();
  };

  const choose = async (p: PlanView) => {
    setErr(null);
    const key = await askKey(tx(lang, `เลือกแผน ${p.name.th} (${priceText(p, lang)})`, `Choose ${p.name.en} (${priceText(p, lang)}).`));
    if (!key) return;
    setBusy(true);
    const r = await api<{ url: string }>("POST", "billing/checkout", { plan: p.id, key });
    setBusy(false);
    if (!r.ok) return setErr(errorText(r, lang));
    // the provider's own checkout page (the fake provider's is a box on this page)
    window.location.assign(r.url);
  };

  const cancel = async () => {
    if (!info) return;
    setErr(null);
    const until = dateText(info.current.periodEnd, lang);
    const key = await askKey(
      tx(lang, `ยกเลิกสมาชิก: ใช้ได้ต่อถึง ${until} แล้วจะไม่มีการเรียกเก็บเงินอีก ความคืบหน้าของลูกๆ ยังอยู่ครบ`, `Cancel membership: everything stays open until ${until}, then nothing more is charged. Your children's progress is kept.`),
    );
    if (!key) return;
    setBusy(true);
    const r = await api("POST", "billing/cancel", { key });
    setBusy(false);
    if (!r.ok) return setErr(errorText(r, lang));
    await changed();
  };

  const fake = async (action: string, body: Record<string, unknown> = {}) => {
    setErr(null);
    setBusy(true);
    const r = await api("POST", `billing/fake/${action}`, body);
    setBusy(false);
    if (!r.ok) setErr(errorText(r, lang));
    await changed();
  };

  const closeFake = () => {
    setFakeCheckout(null);
    window.history.replaceState(null, "", "/parent/");
  };

  if (!info) return err ? <p className="text-sm text-[#c0262a]">{err}</p> : <p className="text-sm text-muted">…</p>;
  const m = info.current;
  const paying = PAYING.includes(m.status ?? "none");
  const storeBought = m.source === "apple" || m.source === "google";

  return (
    <div className="flex flex-col gap-3" data-membership-card>
      <div className="rounded-2xl bg-soft p-4">
        <p className="text-xs font-bold uppercase text-muted">{tx(lang, "แผนตอนนี้", "Current plan")}</p>
        <p className="text-xl font-extrabold text-navy">{(info.plans.find((p) => p.id === m.plan)?.name ?? { en: "Free", th: "ฟรี" })[lang === "th" ? "th" : "en"]}</p>
        <p className="text-sm text-navy">{statusText(m, lang)}</p>
        {m.source === "manual" && <p className="mt-1 text-xs text-muted">{tx(lang, "ได้รับจากเจ้าของเว็บ", "Given by the site owner")}</p>}
        {storeBought && <p className="mt-1 text-xs text-muted">{tx(lang, "ซื้อผ่าน App Store / Google Play: จัดการได้ในการตั้งค่าของอุปกรณ์", "Bought in the App Store / Google Play: manage it in your device settings.")}</p>}
      </div>

      {m.trialEndsSoon && (
        <p className="rounded-2xl bg-[#fff8e1] p-3 text-sm text-[#5c4300]">
          {tx(lang, `ช่วงทดลองใช้ฟรีจะจบวันที่ ${dateText(m.trialEnd, lang)} ถ้าไม่อยากใช้ต่อ กดยกเลิกด้านล่างได้เลย`, `Your free trial ends on ${dateText(m.trialEnd, lang)}. If you don't want to continue, you can cancel below.`)}
        </p>
      )}

      <div className="grid gap-2 sm:grid-cols-2">
        {info.plans.map((p) => {
          const current = paying && m.plan === p.id && m.source !== "manual";
          return (
            <div key={p.id} className={`rounded-2xl border-2 p-4 ${current ? "border-purple" : "border-soft"}`}>
              <p className="font-extrabold text-navy">{p.name[lang === "th" ? "th" : "en"]}</p>
              <p className="text-lg font-extrabold text-navy">{priceText(p, lang)}</p>
              {p.pricePlaceholder && <p className="text-xs font-bold text-[#c0262a]">{tx(lang, "ราคาตัวอย่าง ยังไม่ใช่ราคาจริง", "Example price, not final")}</p>}
              <ul className="mt-1 list-disc pl-5 text-xs text-muted">
                <li>{tx(lang, "เปิดทุกเกาะ ทุกบทเรียน ทุกเคส", "Every island, lesson and case")}</li>
                <li>{tx(lang, `สูงสุด ${p.maxChildren} คน`, `Up to ${p.maxChildren} children`)}</li>
                <li>{tx(lang, `ถามครู AI ได้ ${p.aiTutorDailyPerChild} ข้อความ/คน/วัน`, `${p.aiTutorDailyPerChild} AI tutor messages per child per day`)}</li>
                {info.trialAvailable && !paying && p.trialDays > 0 && <li>{tx(lang, `ทดลองใช้ฟรี ${p.trialDays} วัน`, `${p.trialDays}-day free trial`)}</li>}
              </ul>
              <div className="mt-2">
                {current ? (
                  <span className="text-sm font-bold text-purple">{tx(lang, "แผนของคุณ", "Your plan")}</span>
                ) : (
                  <Small tone="purple" disabled={busy || storeBought} onClick={() => void choose(p)}>
                    {paying ? tx(lang, "เปลี่ยนเป็นแผนนี้", "Switch to this plan") : tx(lang, "เลือกแผนนี้", "Choose this plan")}
                  </Small>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-muted">
        {tx(lang, `แผนฟรี: เกาะแรกของทุกชั้น 2 ด่านแรกของทุกวิชา 1 เคสต่ออาชีพ สร้างรถใน Build Lab และครู AI ${info.free.aiTutorDailyPerChild} ข้อความ/คน/วัน`, `Free plan: the first island of every grade, the first 2 levels of every School course, 1 case per job, the Build Lab car, and ${info.free.aiTutorDailyPerChild} AI tutor messages per child per day.`)}
      </p>

      {paying && m.status !== "canceled" && !storeBought && (
        <Small tone="red" disabled={busy} onClick={() => void cancel()}>
          {tx(lang, "ยกเลิกสมาชิก", "Cancel membership")}
        </Small>
      )}

      <div className="rounded-2xl bg-soft p-3">
        <p className="text-sm font-bold text-navy">{tx(lang, "ใบเสร็จ", "Receipts")}</p>
        {info.receipts.length === 0 && <p className="text-xs text-muted">{tx(lang, "ใบเสร็จจะแสดงที่นี่เมื่อเชื่อมต่อระบบชำระเงินแล้ว", "Receipts will appear here once a payment service is connected.")}</p>}
      </div>

      {info.testProvider && (
        <div className="rounded-2xl border-2 border-dashed border-[#e0b44c] p-3">
          <p className="text-xs font-bold uppercase text-[#8a6100]">{tx(lang, "ทดสอบเท่านั้น (ไม่มีเงินจริง)", "Test only (no real money)")}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Small disabled={busy} onClick={() => void fake("renew")}>{tx(lang, "ต่ออายุ", "Renew")}</Small>
            <Small disabled={busy} onClick={() => void fake("fail")}>{tx(lang, "ชำระเงินไม่สำเร็จ", "Payment fails")}</Small>
            <Small disabled={busy} onClick={() => void fake("expire")}>{tx(lang, "หมดอายุ", "Expire")}</Small>
            <Small disabled={busy} onClick={() => void fake("refund")}>{tx(lang, "คืนเงิน", "Refund")}</Small>
          </div>
        </div>
      )}

      {err && (
        <p role="alert" className="rounded-2xl bg-[#fff0f0] px-4 py-3 text-sm font-semibold text-[#c0262a]">
          {err}
        </p>
      )}

      {fakeCheckout && info.testProvider && (
        <Modal onClose={closeFake}>
          <h2 className="text-xl font-extrabold text-navy">🧪 {tx(lang, "หน้าชำระเงินทดสอบ", "Test checkout")}</h2>
          <p className="mt-2 text-sm text-muted">{tx(lang, "นี่คือผู้ให้บริการชำระเงินจำลองสำหรับการพัฒนา ไม่มีเงินจริง ไม่มีบัตรจริง", "This is the fake payment provider for development. No real money, no real card.")}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Small
              tone="purple"
              disabled={busy}
              onClick={async () => {
                await fake("complete", { checkout: fakeCheckout });
                closeFake();
              }}
            >
              {tx(lang, "จ่าย (จำลอง)", "Pay (simulated)")}
            </Small>
            <Small onClick={closeFake}>{tx(lang, "ไม่จ่าย", "Don't pay")}</Small>
          </div>
        </Modal>
      )}
    </div>
  );
}
