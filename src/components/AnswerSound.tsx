import { useSyncExternalStore } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";

const key = "olympic.answer-sounds";
let enabled = true;
try { enabled = localStorage.getItem(key) !== "off"; } catch { /* Session only. */ }
const listeners = new Set<()=>void>();
const subscribe = (fn:()=>void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
let active: HTMLAudioElement | undefined;

export function answerSound(correct: boolean) {
  if (!enabled || typeof Audio === "undefined") return;
  active?.pause();
  active = new Audio(import.meta.env.BASE_URL+"sounds/"+(correct ? "correct" : "retry")+".mp3");
  active.volume = .58;
  void active.play().catch(()=>{}); // Visual feedback works even if the browser blocks playback.
}

export default function AnswerSound() {
  const tr = translate(useBahasa().bahasa);
  const on = useSyncExternalStore(subscribe,()=>enabled);
  const label = tr("Efek suara jawaban","Answer sounds","答題音效");
  return <button type="button" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-xl shadow-sm"
    role="switch" aria-label={label} aria-checked={on} title={label} onClick={()=>{
      enabled = !enabled;
      if (!enabled) active?.pause();
      try {localStorage.setItem(key,enabled?"on":"off");} catch { /* Session only. */ }
      listeners.forEach(fn=>fn());
      if (enabled) answerSound(true);
    }}><span aria-hidden="true">{on?"🔊":"🔇"}</span></button>;
}
