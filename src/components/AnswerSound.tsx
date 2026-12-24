import { useEffect, useSyncExternalStore } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";

const key = "olympic.answer-sounds";
let enabled = true;
try { enabled = localStorage.getItem(key) !== "off"; } catch { /* Session only. */ }
const listeners = new Set<()=>void>();
const subscribe = (fn:()=>void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
let active: HTMLAudioElement | undefined;
type Effect = "tap" | "correct" | "retry";
const clips: Partial<Record<Effect, HTMLAudioElement>> = {};
let answered = false;

function playEffect(name: Effect) {
  if (!enabled || typeof Audio === "undefined") return;
  active?.pause();
  active = clips[name] ??= new Audio(import.meta.env.BASE_URL+"sounds/"+name+".mp3");
  active.currentTime = 0;
  active.volume = name === "tap" ? .46 : .58;
  void active.play().catch(()=>{}); // Visual feedback works even if the browser blocks playback.
}

export function answerSound(correct: boolean) {
  answered = true;
  playEffect(correct ? "correct" : "retry");
}

export function useTapSounds() {
  useEffect(() => {
    // Give the answer handler priority over the ordinary button sound.
    const before = () => { answered = false; };
    const after = (event: MouseEvent) => {
      if (!enabled || answered || document.querySelector(".record.live")) return;
      const path = event.composedPath().filter((el): el is Element => el instanceof Element);
      if (path.some(el => el.matches("[data-no-tap], .speaking, .bee-speak, .voice-dialog, .test-audio"))) return;
      if (path.some(el => el.matches("button:enabled, a[href], summary, [role=button]:not([aria-disabled=true])"))) {
        playEffect("tap");
      }
    };
    document.addEventListener("click", before, true);
    document.addEventListener("click", after);
    return () => {
      document.removeEventListener("click", before, true);
      document.removeEventListener("click", after);
    };
  }, []);
}

export default function AnswerSound() {
  const tr = translate(useBahasa().bahasa);
  const on = useSyncExternalStore(subscribe,()=>enabled);
  const label = tr("Efek suara","Sound effects","音效");
  return <button type="button" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-xl shadow-sm"
    role="switch" data-no-tap aria-label={label} aria-checked={on} title={label} onClick={()=>{
      enabled = !enabled;
      if (!enabled) active?.pause();
      try {localStorage.setItem(key,enabled?"on":"off");} catch { /* Session only. */ }
      listeners.forEach(fn=>fn());
      if (enabled) playEffect("tap");
    }}><span aria-hidden="true">{on?"🔊":"🔇"}</span></button>;
}
