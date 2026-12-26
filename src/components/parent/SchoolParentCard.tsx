"use client";

// Botopia School settings for parents: the child's starting grade (default from age) and the subject switches.
// Scores and progress are in LearningReportCard.
import { useEffect, useState } from "react";
import { GRADES, ageGrade, thaiGrade } from "@/lib/school/catalog";
import { type SchoolRecord, loadSchool, startGrade, updateSchool } from "@/lib/school/progress";
import { setVideosAllowed, videosAllowed } from "@/lib/school/media";
import { aiAllowed, setAiAllowed } from "@/lib/school/ai-switch";
import { labAllowed, setLabAllowed } from "@/lib/school/lab";
import { levelsOpenAll, setLevelsOpenAll } from "@/lib/school/open-levels";
import { type EnglishSwitch, setEnglishSwitch } from "@/lib/school/english";
import { loadProfiles } from "@/lib/storage";
import { Modal } from "@/components/account/ui";
import VideoReviewList from "./VideoReviewList";
import { Explain } from "./parts";

export default function SchoolParentCard({ profileId, name, age, language }: { profileId: string; name: string; age: number; language: "th" | "en" }) {
  const th = language === "th";
  const [rec, setRec] = useState<SchoolRecord | null>(null);
  const [videos, setVideos] = useState(true);
  const [ai, setAi] = useState(true);
  // AI is a normal subject with no switch of its own; the switch only shows for a parent who had turned it off
  const [aiWasOff, setAiWasOff] = useState(false);
  const [lab, setLab] = useState(true);
  const [openAll, setOpenAll] = useState(false);
  const [eng, setEng] = useState<EnglishSwitch>({});
  const [review, setReview] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRec(loadSchool(profileId));
    setVideos(videosAllowed(loadProfiles().find((p) => p.id === profileId)));
    setAi(aiAllowed(loadProfiles().find((p) => p.id === profileId)));
    setAiWasOff(!aiAllowed(loadProfiles().find((p) => p.id === profileId)));
    setLab(labAllowed(loadProfiles().find((p) => p.id === profileId)));
    setOpenAll(levelsOpenAll(loadProfiles().find((p) => p.id === profileId)));
    setEng(loadProfiles().find((p) => p.id === profileId)?.english ?? {});
  }, [profileId]);
  if (!rec) return null;

  const start = startGrade(rec, age);
  return (
    <div className="rounded-3xl bg-white p-4 shadow-sm">
      <label className="mt-2 flex flex-wrap items-center gap-2 text-sm text-navy">
        <span className="font-bold">{th ? "ชั้นเริ่มต้น" : "Starting grade"}</span>
        <select
          value={start}
          onChange={(e) => {
            const g = Number(e.target.value);
            setRec(
              updateSchool((r) => {
                r.grade = g === ageGrade(age) ? undefined : g;
                r.viewing = g;
              }, profileId),
            );
          }}
          className="min-h-11 rounded-xl border-2 border-soft bg-white px-3 font-bold"
        >
          {GRADES.map((g) => (
            <option key={g} value={g}>
              {th ? `${thaiGrade(g)} (Grade ${g})` : `Grade ${g}`}
              {g === ageGrade(age) ? (th ? " · ตามอายุ" : " · by age") : ""}
            </option>
          ))}
        </select>
      </label>
      <p className="mt-1 text-xs text-muted">
        {th
          ? "ทุกชั้นเปิดให้ลูกเลือกเรียนได้เลย ตามความเก่งของแต่ละคน ภายในแต่ละคอร์สยังต้องผ่านด่านก่อนหน้าก่อนเปิดด่านถัดไป และลูกข้ามด้วยการสอบข้ามได้"
          : "Every grade is open, so a child can follow their own pace. Inside a course, a level opens after the one before it, and the child can test out."}
      </p>
      <div className="mt-3 flex items-center justify-between gap-4 rounded-2xl bg-soft p-3">
        <div>
          <p className="text-sm font-bold text-navy">🎬 {th ? "วิดีโอในบทเรียน" : "Videos in lessons"}</p>
          <Explain lang={language} short={th ? "คลิปสั้นจากช่องที่เชื่อถือได้ เล่นในแอป" : "Short clips from trusted channels, inside the app."}>
            {th
              ? `คลิปสั้นจากช่องที่เชื่อถือได้ (เช่น NASA, SciShow Kids, Crash Course Kids) เล่นในแอป ${name} เปลี่ยนเองไม่ได้ รูปภาพยังแสดงตามปกติ`
              : `Short clips from trusted channels (e.g. NASA, SciShow Kids, Crash Course Kids), played inside the app. ${name} can't change this. Photos always show.`}
          </Explain>
          <button type="button" onClick={() => setReview(true)} className="mt-1 text-xs font-bold text-purple underline">
            {th ? "ดูรายการวิดีโอทั้งหมด" : "Review the video list"}
          </button>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={videos}
          aria-label={th ? `วิดีโอในบทเรียนของ ${name}` : `Videos in lessons for ${name}`}
          onClick={() => {
            setVideosAllowed(profileId, !videos);
            setVideos(!videos);
          }}
          className={`relative h-8 w-14 shrink-0 rounded-full transition ${videos ? "bg-purple" : "bg-white"}`}
        >
          <span className={`absolute top-1 h-6 w-6 rounded-full shadow transition ${videos ? "left-7 bg-white" : "left-1 bg-navy/30"}`} />
        </button>
      </div>
      {aiWasOff && <div className="mt-3 flex items-center justify-between gap-4 rounded-2xl bg-soft p-3">
        <div>
          <p className="text-sm font-bold text-navy">🦜 {th ? "วิชา AI (ปัญญาประดิษฐ์)" : "AI subject"}</p>
          <Explain lang={language} short={th ? "บทเรียนเรื่อง AI ป.3 ถึง ม.6" : "Lessons about AI, Grades 3 to 12."}>
            {th
              ? `ตั้งแต่ป.3 ถึง ม.6: เรียนว่า AI ทำงานอย่างไร เขียนคำสั่งให้ชัด ตรวจคำตอบที่ผิด และใช้อย่างปลอดภัย เป็นบทเรียนในแอป (AI ตอบจริงเฉพาะใน Prompt Lab ด้านล่าง ซึ่งมีสวิตช์แยก) ม.1 ขึ้นไปมีห้อง Code Lab ให้รันโค้ดไพทอนหรือ JavaScript จริงบนเครื่องของลูก ไม่ต่ออินเทอร์เน็ต หยุดเองใน 5 วินาที ปิดวิชา AI เมื่อไหร่ก็ได้ ${name} เปลี่ยนเองไม่ได้`
              : `Grades 3–12: how AI works, writing clear prompts, checking wrong answers and staying safe. It is lessons inside the app (a real AI answers only in the Prompt Lab below, which has its own switch). From Grade 7 there is a Code Lab where the child runs real Python or JavaScript on their own device, with no internet, stopped after 5 seconds. Turn the AI subject off any time. ${name} can't change this.`}
          </Explain>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={ai}
          aria-label={th ? `วิชา AI ของ ${name}` : `AI subject for ${name}`}
          onClick={() => {
            setAiAllowed(profileId, !ai);
            setAi(!ai);
          }}
          className={`relative h-8 w-14 shrink-0 rounded-full transition ${ai ? "bg-purple" : "bg-white"}`}
        >
          <span className={`absolute top-1 h-6 w-6 rounded-full shadow transition ${ai ? "left-7 bg-white" : "left-1 bg-navy/30"}`} />
        </button>
      </div>}
      <div className="mt-3 flex items-center justify-between gap-4 rounded-2xl bg-soft p-3">
        <div>
          <p className="text-sm font-bold text-navy">🧪 {th ? "Prompt Lab (AI ตอบจริง)" : "Prompt Lab (a real AI answers)"}</p>
          <Explain lang={language} short={th ? "ลูกเขียนคำสั่งสั้น ๆ แล้ว AI ตอบจริง" : "Your child writes a short prompt and a real AI answers."}>
            {th
              ? `ในวิชา AI เด็กเขียนคำสั่งสั้น ๆ (ไม่เกิน 300 ตัวอักษร ป.4–6, 600 ม.1–2, 800 ม.3–6) แล้ว AI ตอบจริง ระบบกันข้อมูลส่วนตัว ไม่มีแชทต่อเนื่อง ลองได้รอบละ 6 ครั้ง ทุกครั้งอ่านได้ในประวัติแชท ${name} เปลี่ยนเองไม่ได้`
              : `In the AI subject, a child writes a short prompt (up to 300 characters in Grades 4–6, 600 in 7–8, 800 in 9–12) and a real AI answers. Private details are blocked, there is no ongoing chat, 6 tries per visit, and every try is in the chat history. ${name} can't change this.`}
          </Explain>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={lab}
          aria-label={th ? `Prompt Lab ของ ${name}` : `Prompt Lab for ${name}`}
          onClick={() => {
            setLabAllowed(profileId, !lab);
            setLab(!lab);
          }}
          className={`relative h-8 w-14 shrink-0 rounded-full transition ${lab ? "bg-purple" : "bg-white"}`}
        >
          <span className={`absolute top-1 h-6 w-6 rounded-full shadow transition ${lab ? "left-7 bg-white" : "left-1 bg-navy/30"}`} />
        </button>
      </div>
      <div className="mt-3 flex items-center justify-between gap-4 rounded-2xl bg-soft p-3">
        <div>
          <p className="text-sm font-bold text-navy">🔓 {th ? "เปิดทุกด่านในแต่ละคอร์ส" : "Open every level in a course"}</p>
          <Explain lang={language} short={th ? "เลือกเรียนด่านไหนก่อนก็ได้" : "Any level can be opened first."}>
            {th
              ? `ปกติบางด่านเปิดเมื่อผ่านด่านที่ต้องรู้ก่อน (ในชั้นเด็กเล็ก) ถ้าเปิดสวิตช์นี้ ${name} จะเปิดด่านไหนก็ได้ทันที เหมาะกับเด็กที่เก่งกว่าชั้น ${name} เปลี่ยนเองไม่ได้`
              : `Normally some levels open after the level they build on (in the younger grades). Switch this on and ${name} can open any level straight away, which suits a child who is ahead. ${name} can't change this.`}
          </Explain>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={openAll}
          aria-label={th ? `เปิดทุกด่านของ ${name}` : `Open every level for ${name}`}
          onClick={() => {
            setLevelsOpenAll(profileId, !openAll);
            setOpenAll(!openAll);
          }}
          className={`relative h-8 w-14 shrink-0 rounded-full transition ${openAll ? "bg-purple" : "bg-white"}`}
        >
          <span className={`absolute top-1 h-6 w-6 rounded-full shadow transition ${openAll ? "left-7 bg-white" : "left-1 bg-navy/30"}`} />
        </button>
      </div>
      <div className="mt-3 rounded-2xl bg-soft p-3">
        <p className="text-sm font-bold text-navy">🐦 {th ? "ภาษาอังกฤษตั้งแต่ศูนย์ (Sky Bus English)" : "English from zero (Sky Bus English)"}</p>
        <label className="mt-2 flex flex-wrap items-center gap-2 text-sm text-navy">
          <span className="font-bold">{th ? "คำอธิบายภาษาไทย" : "Thai help"}</span>
          <select
            value={eng.thaiHelp ?? "auto"}
            onChange={(e) => {
              const v = e.target.value;
              setEnglishSwitch(profileId, { thaiHelp: v === "auto" ? undefined : (v as "on" | "tap" | "off") });
              setEng(loadProfiles().find((p) => p.id === profileId)?.english ?? {});
            }}
            className="min-h-11 rounded-xl border-2 border-white bg-white px-3 font-bold"
          >
            <option value="auto">{th ? "อัตโนมัติ (เปิดใน Pre-A1/A1, แตะดูใน A2, ปิดใน B1)" : "Automatic (on in Pre-A1/A1, tap in A2, off in B1)"}</option>
            <option value="on">{th ? "เปิดตลอด" : "Always on"}</option>
            <option value="tap">{th ? "แตะเพื่อดู" : "Tap to show"}</option>
            <option value="off">{th ? "ปิด" : "Off"}</option>
          </select>
        </label>
        <div className="mt-2 flex items-center justify-between gap-4">
          <p className="text-xs text-muted">
            {th
              ? "ปุ่ม “พูดตาม” (ไมโครโฟน) Chrome ส่งเสียงให้ผู้พัฒนาเบราว์เซอร์เพื่อแปลงเป็นข้อความ Botopia ไม่เก็บเสียง ปิดได้ที่นี่"
              : "The “Say it” microphone button. Chrome sends the audio to the browser's maker to turn it into text; Botopia never stores audio. Switch it off here."}
          </p>
          <button
            type="button"
            role="switch"
            aria-checked={eng.mic !== false}
            aria-label={th ? `ปุ่มพูดตามของ ${name}` : `Say it button for ${name}`}
            onClick={() => {
              setEnglishSwitch(profileId, { mic: eng.mic === false ? undefined : false });
              setEng(loadProfiles().find((p) => p.id === profileId)?.english ?? {});
            }}
            className={`relative h-8 w-14 shrink-0 rounded-full transition ${eng.mic !== false ? "bg-purple" : "bg-white"}`}
          >
            <span className={`absolute top-1 h-6 w-6 rounded-full shadow transition ${eng.mic !== false ? "left-7 bg-white" : "left-1 bg-navy/30"}`} />
          </button>
        </div>
      </div>
      <p className="mt-2 text-xs text-muted">{th ? "บทสนทนากับครู AI ทุกวิชาดูได้ในแท็บแชตครู" : "Every chat with the AI teachers is in the Chats tab."}</p>
      {review && (
        <Modal wide onClose={() => setReview(false)}>
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-lg font-extrabold text-navy">🎬 {th ? "วิดีโอในบทเรียน Botopia School" : "Botopia School lesson videos"}</p>
            <button type="button" onClick={() => setReview(false)} className="min-h-11 rounded-full bg-soft px-4 font-bold text-navy">
              ✕
            </button>
          </div>
          <VideoReviewList language={language} />
        </Modal>
      )}
    </div>
  );
}
