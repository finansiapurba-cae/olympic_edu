import { useEffect } from "react";
import { effectGain, onVolume } from "../lib/volume";

type Effect = "tap" | "correct" | "retry";
const strength: Record<Effect, number> = { tap: .75, correct: 1, retry: 1 };
const address = (name: Effect) => import.meta.env.BASE_URL + "sounds/" + name + ".mp3";
let answered = false;

// iPhones ignore the volume of an audio element, so effects go through a gain node.
// Older browsers and local files use a normal audio element instead.
let context: AudioContext | undefined;
let gain: GainNode | undefined;
let playing: AudioBufferSourceNode | undefined;
let fallback: HTMLAudioElement | undefined;
const buffers: Partial<Record<Effect, Promise<AudioBuffer>>> = {};

function playElement(name: Effect) {
  if (typeof Audio === "undefined") return;
  fallback?.pause();
  fallback = new Audio(address(name));
  fallback.volume = Math.min(1, effectGain() * strength[name]);
  void fallback.play().catch(() => {}); // Visual feedback works even if the browser blocks playback.
}

export function playEffect(name: Effect) {
  if (!effectGain()) return;
  if (typeof AudioContext === "undefined" || location.protocol === "file:") return playElement(name);
  try {
    if (!context) {
      context = new AudioContext();
      gain = context.createGain();
      gain.connect(context.destination);
    }
    const ctx = context;
    if (ctx.state !== "running") void ctx.resume().catch(() => {});
    const asked = performance.now();
    (buffers[name] ??= fetch(address(name)).then(r => {
      if (!r.ok) throw Error("Sound unavailable");
      return r.arrayBuffer();
    }).then(data => ctx.decodeAudioData(data))).then(buffer => {
      // A sound that took too long to load would no longer match the tap.
      if (performance.now() - asked > 900 || !effectGain()) return;
      try { playing?.stop(); } catch { /* Already finished. */ }
      gain!.gain.value = effectGain() * strength[name];
      playing = ctx.createBufferSource();
      playing.buffer = buffer;
      playing.connect(gain!);
      playing.start();
    }).catch(() => { delete buffers[name]; playElement(name); });
  } catch { playElement(name); }
}
onVolume(() => { if (!effectGain()) { try { playing?.stop(); } catch { /* Already finished. */ } fallback?.pause(); } });

export function answerSound(correct: boolean) {
  answered = true;
  playEffect(correct ? "correct" : "retry");
}

export function useTapSounds() {
  useEffect(() => {
    // Give the answer handler priority over the ordinary button sound.
    const before = () => { answered = false; };
    const after = (event: MouseEvent) => {
      if (answered || document.querySelector(".record.live")) return;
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
