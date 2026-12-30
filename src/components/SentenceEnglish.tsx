import { useId } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import type { Soal } from "../types";
import { useReadingPreference } from "./ReadingPreference";

export const hasSentenceGap = (q: Soal) =>
  q.mapel === "zh" && q.teks.en.pertanyaan.includes("＿");

export default function SentenceEnglish({ q, answered }: { q: Soal; answered: boolean }) {
  const { english, toggleEnglish } = useReadingPreference();
  const tr = translate(useBahasa().bahasa);
  const id = useId();
  if (q.mapel !== "zh" || !q.englishSentence) return null;
  const parts = /^([^{}]*)\{([^{}]+)\}([^{}]*)$/.exec(q.englishSentence);
  // Before marking, never mount an answer or an unmasked example, even for a screen reader.
  if (!answered && (!hasSentenceGap(q) || !parts)) return null;
  return <div className="sentence-english">
    <button type="button" className="sentence-switch" aria-pressed={english}
        aria-controls={id} onClick={toggleEnglish}>
      {tr("Terjemahan Inggris", "English translation", "英文翻譯")} <span aria-hidden="true" />
    </button>
    <div id={id} className="sentence-meaning" lang="en" aria-live="polite" aria-atomic="true">
      {english && (parts ? <>{parts[1]}{answered ? <mark>{parts[2]}</mark> :
        <span className="sentence-blank"><span className="sr-only">blank</span></span>}{parts[3]}</> : q.englishSentence)}
    </div>
  </div>;
}
