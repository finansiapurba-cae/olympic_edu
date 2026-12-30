import { useCallback, useEffect, useRef, useState } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { onVolume, voiceGain } from "../lib/volume";
import type { Bahasa, Kelas, Soal } from "../types";
import { bisa, noChineseVoice, SpeakerIcon, speechTurn, ucapkan, usesRecording, utterance, voiceIsOff } from "./Suara";

export function useReadAloud(grade: Kelas) {
  const key = "olympic.read-questions." + (grade <= 2 ? "junior" : "senior");
  const [auto, setAuto] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved === null ? grade <= 2 : saved === "on";
    } catch { return grade <= 2; }
  });
  function toggle() {
    try { localStorage.setItem(key, auto ? "off" : "on"); } catch { /* Session only. */ }
    setAuto(!auto);
  }
  return { auto, toggle };
}

export function spoken(text: string, language: Bahasa) {
  const tr = translate(language);
  return text.replace(/\$/g, "").replace(/\\(?:times|cdot)/g, " × ").replace(/\\div/g, " ÷ ")
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "$1 / $2")
    .replace(/\\square|□|＿+|_{2,}/g, tr(" kotak kosong ", " blank ", " 空格 "))
    .replace(/\\(?:text|mathrm)\{([^{}]*)\}/g, "$1");
}

/** English courses mix languages: hand English sentences and "quoted" words to an English voice. */
function voices(question: Soal, bahasa: Bahasa): [string, Bahasa][] {
  const lines = question.teks[bahasa].pertanyaan.split("\n").filter(Boolean);
  if (question.pola === "gambar") return [[lines[0], bahasa]];
  if (question.susunan) return lines.map(line => [line, bahasa]);
  if (question.mapel === "zh") return lines.map((line, i) => [line, i > 0 ? "zh" : bahasa]);
  if (question.mapel !== "eng" || bahasa === "en") return lines.map(line => [line, bahasa]);
  const english = question.teks.en.pertanyaan;
  return lines.flatMap(line => english.split("\n").includes(line) ? [[line, "en"] as [string, Bahasa]]
    : line.split(/("[^"]+")/).filter(part => /[\p{L}\d]/u.test(part))
      .map((part): [string, Bahasa] => [part, part.startsWith('"') && english.includes(part) ? "en" : bahasa]));
}

/** Only pronounce the displayed prompt and its listening cue. Never queue the answer or explanation. */
export default function QuestionReader({ question, auto, toggle, active = true }: {
  question: Soal; auto: boolean; toggle: () => void; active?: boolean;
}) {
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const [failed, setFailed] = useState(false);
  const reading = useRef(false);
  const stopRecorded = useRef<() => void>();
  const stop = useCallback(() => {
    if (reading.current) {
      reading.current = false;
      window.speechSynthesis?.cancel();
      stopRecorded.current?.();
    }
  }, []);
  const play = useCallback(() => {
    stop();
    if (voiceIsOff()) return;
    const parts = voices(question, bahasa);
    if (question.suara && !question.suaraAkhir && question.pola !== "baca") parts.push([question.suara, question.mapel === "zh" ? "zh" : "en"]);
    // The recorded word follows the question, even where the device cannot read the question itself.
    const word = question.mapel === "zh" && !question.suaraAkhir && question.suara && question.pola !== "baca" && usesRecording(question.suara) ? question.suara : undefined;
    if (word) parts.pop();
    const turn = speechTurn();
    let watch: number | undefined;
    const readWord = () => {
      window.clearTimeout(watch);
      if (!reading.current || turn !== speechTurn()) return;
      reading.current = false;
      if (word) stopRecorded.current = ucapkan(word, false, true, () => setFailed(true));
    };
    reading.current = true;
    setFailed(false);
    window.speechSynthesis?.cancel();
    const lines = bisa ? parts.filter(([, language]) => language !== "zh" || !noChineseVoice()) : [];
    if (lines.length < parts.length && !word) setFailed(true);
    if (!lines.length) return readWord();
    lines.forEach(([line, language], index) => {
      const last = index === lines.length - 1;
      const speech = utterance(spoken(line, language), language, false);
      speech.onstart = () => window.clearTimeout(watch);
      speech.onerror = event => {
        window.clearTimeout(watch);
        if (!reading.current || ["interrupted", "canceled"].includes(event.error)) return;
        if (!word) setFailed(true);
        if (last) readWord();
      };
      if (last) speech.onend = readWord;
      window.speechSynthesis.speak(speech);
    });
    // Some browsers accept speech and never start it. The word should still be heard.
    if (word) watch = window.setTimeout(() => {
      if (!reading.current || turn !== speechTurn()) return;
      window.speechSynthesis.cancel();
      readWord();
    }, 2000);
  }, [bahasa, question, stop]);
  useEffect(() => {
    setFailed(false);
    const timer = auto && active && voiceGain() ? window.setTimeout(play, 220) : undefined;
    const unsubscribe = onVolume(() => { if (!voiceGain()) stop(); });
    const stopPrompt = () => { window.clearTimeout(timer); stop(); };
    window.addEventListener("oe:read-choice", stopPrompt);
    return () => { window.removeEventListener("oe:read-choice", stopPrompt); unsubscribe(); stopPrompt(); };
  }, [auto, active, play, stop]);

  const label = tr("Bacakan soal", "Read the question aloud", "朗讀題目");
  return <div className="question-reader">
    <button data-no-tap type="button" aria-label={label} title={label} onClick={play}><SpeakerIcon /></button>
    <label><input type="checkbox" checked={auto} onChange={toggle} /> {tr("Otomatis", "Auto-read", "自動朗讀")}</label>
    {failed && <span role="status">{tr("Suaranya belum ada. Baca soalnya dulu, ya.", "Voice is unavailable. You can still read the question.", "目前無法播放語音，仍可閱讀題目。")}</span>}
  </div>;
}
