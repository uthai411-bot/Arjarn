"use client";

import { useEffect, useRef, useState } from "react";
import { Profile } from "@/types";
import { t } from "@/lib/i18n";
import { getCareer } from "@/lib/careers";
import { deriveTierKey } from "@/lib/tiers";
import { TutorContext } from "@/lib/tutor-prompt";
import { buildSuggestionChips } from "@/lib/tutorChips";
import { getSessionMinutesElapsed } from "@/lib/storage";
import { appendTranscriptMessage, createTranscriptSession } from "@/lib/transcripts";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatSheetProps {
  profile: Profile;
  context: TutorContext;
  onClose: () => void;
}

const SOFT_END_MINUTES = 20;

export default function ChatSheet({ profile, context, onClose }: ChatSheetProps) {
  const lang = profile.language;
  const career = getCareer(profile.career);
  const careerName = career ? (lang === "th" ? career.name_th : career.name_en) : profile.career;
  const tierKey = deriveTierKey(profile.age);
  const isExplorer = tierKey === "explorer";

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [showSoftEnd, setShowSoftEnd] = useState(false);
  const sessionIdRef = useRef<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const topic = context.missionTitle_th ?? context.stageTitle_th ?? careerName;
    const session = createTranscriptSession(profile.id, topic);
    sessionIdRef.current = session.id;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShowSoftEnd(getSessionMinutesElapsed(profile.id) >= SOFT_END_MINUTES);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const chips = buildSuggestionChips(context, careerName, lang);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isStreaming) return;
    const sessionId = sessionIdRef.current;
    const userMessage: ChatMessage = { role: "user", content: text.trim() };
    const nextMessages = [...messages, userMessage];
    setMessages([...nextMessages, { role: "assistant", content: "" }]);
    setInput("");
    setIsStreaming(true);
    if (sessionId) {
      appendTranscriptMessage(profile.id, sessionId, {
        ...userMessage,
        timestamp: new Date().toISOString(),
      });
    }

    if (getSessionMinutesElapsed(profile.id) >= SOFT_END_MINUTES) {
      setShowSoftEnd(true);
    }

    try {
      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: { age: profile.age, language: profile.language, career: profile.career },
          context,
          messages: nextMessages,
        }),
      });

      if (!response.ok || !response.body) {
        throw new Error("tutor request failed");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantText = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        assistantText += decoder.decode(value, { stream: true });
        const snapshot = assistantText;
        setMessages((prev) => {
          const copy = [...prev];
          copy[copy.length - 1] = { role: "assistant", content: snapshot };
          return copy;
        });
      }

      if (sessionId && assistantText) {
        appendTranscriptMessage(profile.id, sessionId, {
          role: "assistant",
          content: assistantText,
          timestamp: new Date().toISOString(),
        });
      }
    } catch {
      const fallback = t("ajarnNapping", lang);
      setMessages((prev) => {
        const copy = [...prev];
        copy[copy.length - 1] = { role: "assistant", content: fallback };
        return copy;
      });
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy/40 sm:items-center">
      <div className="flex h-[85vh] w-full max-w-lg flex-col rounded-t-3xl bg-white shadow-2xl sm:h-[75vh] sm:rounded-3xl">
        <header className="flex items-center justify-between border-b border-soft px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🦉</span>
            <span className="font-bold text-navy">{t("chatWithAjarn", lang)}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-soft text-navy"
          >
            ✕
          </button>
        </header>

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-4">
          {messages.length === 0 && (
            <p className="mb-4 text-center text-sm text-muted">
              {lang === "th" ? "ถามอะไร AJARN ก็ได้เลย!" : "Ask AJARN anything!"}
            </p>
          )}
          <div className="flex flex-col gap-3">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  message.role === "user"
                    ? "ml-auto bg-purple text-white"
                    : "bg-soft text-navy"
                }`}
              >
                {message.content || (
                  <span className="italic text-navy/50">{t("ajarnThinking", lang)}</span>
                )}
              </div>
            ))}
          </div>

          {showSoftEnd && (
            <div className="mt-4 rounded-2xl bg-[#FFF4D6] p-4 text-center text-sm font-semibold text-[#B8860B]">
              {t("softSessionEnd", lang)}
            </div>
          )}
        </div>

        <div className="border-t border-soft px-5 py-4">
          <div className="mb-3 flex flex-wrap gap-2">
            {chips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                disabled={isStreaming}
                onClick={() => sendMessage(chip.message)}
                className="rounded-full bg-soft px-4 py-2 text-sm font-semibold text-navy transition hover:bg-purple/20 disabled:opacity-50"
              >
                {chip.label}
              </button>
            ))}
          </div>

          {!isExplorer && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t("typeMessage", lang)}
                disabled={isStreaming}
                className="flex-1 rounded-full border border-soft bg-soft px-4 py-3 text-sm outline-none focus:border-purple"
              />
              <button
                type="submit"
                disabled={isStreaming || !input.trim()}
                className="rounded-full bg-purple px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
              >
                {t("send", lang)}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
