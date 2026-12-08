"use client";

import {
  ActivityBlock,
  CodeChallengeActivityData,
  Language,
  MatchActivityData,
  SequenceActivityData,
  SortActivityData,
  TapPartsActivityData,
} from "@/types";
import SortActivity from "./activities/SortActivity";
import SequenceActivity from "./activities/SequenceActivity";
import MatchActivity from "./activities/MatchActivity";
import TapPartsActivity from "./activities/TapPartsActivity";
import CodeChallengeActivity from "./activities/CodeChallengeActivity";

interface ActivityBlockViewProps {
  block: ActivityBlock;
  language: Language;
  onComplete: () => void;
}

export default function ActivityBlockView({ block, language, onComplete }: ActivityBlockViewProps) {
  switch (block.activityType) {
    case "sort":
      return (
        <SortActivity data={block.data as SortActivityData} language={language} onComplete={onComplete} />
      );
    case "sequence":
      return (
        <SequenceActivity
          data={block.data as SequenceActivityData}
          language={language}
          onComplete={onComplete}
        />
      );
    case "match":
      return (
        <MatchActivity data={block.data as MatchActivityData} language={language} onComplete={onComplete} />
      );
    case "tap_parts":
      return (
        <TapPartsActivity
          data={block.data as TapPartsActivityData}
          language={language}
          onComplete={onComplete}
        />
      );
    case "code_challenge":
      return (
        <CodeChallengeActivity
          data={block.data as CodeChallengeActivityData}
          language={language}
          onComplete={onComplete}
        />
      );
    default:
      return null;
  }
}
