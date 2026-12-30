import { useEffect, useRef, useState, type ReactNode } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { onVolume, voiceGain } from "../lib/volume";
import type { Huruf } from "../types";
import { spoken } from "./QuestionReader";
import { bisa, SpeakerIcon, utterance, voiceIsOff } from "./Suara";
import "./ChoiceAudio.css";

export default function ChoiceAudio({ enabled, text, letter, children }: {
  enabled: boolean; text: string; letter: Huruf; children: ReactNode;
}) {
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const current = useRef<SpeechSynthesisUtterance>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    function stop() {
      if (!current.current) return;
      current.current = undefined;
      window.speechSynthesis?.cancel();
    }
    const off = onVolume(() => { if (!voiceGain()) stop(); });
    return () => { off(); stop(); };
  }, [text, bahasa, enabled]);
  if (!enabled) return <>{children}</>;
  const label = tr("Dengarkan pilihan ", "Listen to choice ", "聽選項 ") + letter;
  function speak() {
    if (voiceIsOff()) return;
    if (!bisa) { setFailed(true); return; }
    window.dispatchEvent(new Event("oe:read-choice"));
    const speech = utterance(spoken(text, bahasa), bahasa, false);
    window.speechSynthesis.cancel();
    current.current = speech;
    setFailed(false);
    speech.onend = () => { if (current.current === speech) current.current = undefined; };
    speech.onerror = e => {
      if (current.current !== speech) return;
      current.current = undefined;
      if (e.error !== "canceled" && e.error !== "interrupted") setFailed(true);
    };
    window.speechSynthesis.speak(speech);
  }
  return <div className="answer-with-audio">
    {children}
    <button type="button" data-no-tap className="choice-speaker" onClick={speak} aria-label={label} title={label}><SpeakerIcon /></button>
    {failed && <small role="status">{tr("Suara belum tersedia.", "Voice unavailable.", "暫時無法播放語音。")}</small>}
  </div>;
}
