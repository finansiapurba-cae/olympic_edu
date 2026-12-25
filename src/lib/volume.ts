/** How loud the app is, in percent. Voice covers speech, stories and videos; effects are the button and answer sounds. */
export interface Volume { voice: number; effects: number; muted: boolean }

const key = "olympic.volume";
/** Softer than the first version of the app, which played voices at 94 and effects at up to 58. */
export const VOLUME_AWAL: Volume = { voice: 55, effects: 30, muted: false };
const percent = (n: unknown, fallback: number) => typeof n === "number" && Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n))) : fallback;

/** Reads a saved setting. Learners who had turned effects off before this panel existed keep them off. */
export function readVolume(saved: string | null, oldEffects: string | null = null): Volume {
  const start = { ...VOLUME_AWAL, effects: oldEffects === "off" ? 0 : VOLUME_AWAL.effects };
  try {
    const x = JSON.parse(saved ?? "{}") ?? {};
    return { voice: percent(x.voice, start.voice), effects: percent(x.effects, start.effects), muted: x.muted === true };
  } catch { return start; }
}

let current = VOLUME_AWAL;
try { current = readVolume(localStorage.getItem(key), localStorage.getItem("olympic.answer-sounds")); } catch { /* Session only. */ }

const listeners = new Set<() => void>();
export const onVolume = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
export const volumeNow = () => current;
export function setVolume(next: Partial<Volume>) {
  current = readVolume(JSON.stringify({ ...current, ...next }));
  try { localStorage.setItem(key, JSON.stringify(current)); } catch { /* Session only. */ }
  listeners.forEach(fn => fn());
}

/** 0 to 1, ready for an audio player. */
export const voiceGain = () => current.muted ? 0 : current.voice / 100;
export const effectGain = () => current.muted ? 0 : current.effects / 100;

let context: AudioContext | undefined;
/** The app's one audio mixer. Browsers only start it after a tap, so every call tries to wake it. */
export function mixer() {
  if (typeof AudioContext === "undefined" || location.protocol === "file:") return;
  context ??= new AudioContext();
  if (context.state !== "running") void context.resume().catch(() => {});
  return context;
}

// iPhones and iPads ignore the volume of an audio or video element. They accept the
// new value and put the old one back a moment later, so the check has to wait.
// Speech follows its own volume there and needs no help.
let locked = false;
if (typeof Audio !== "undefined") {
  const probe = new Audio();
  try { locked = probe.matches(":volume-locked"); } catch { /* Not a WebKit browser. */ }
  probe.volume = .5;
  setTimeout(() => { locked ||= probe.volume !== .5; }, 60);
}
export const volumeLocked = () => locked;

/** Keeps a story, recording or video at the chosen loudness. Returns a clean-up function. */
export function followVolume(el: HTMLMediaElement) {
  let gain: GainNode | undefined;
  const apply = () => {
    const loud = voiceGain();
    el.muted = loud === 0;
    if (gain) gain.gain.value = loud;
    else el.volume = loud;
  };
  // Where the element's own volume is locked, its sound goes through the mixer instead.
  // This waits until the mixer runs, because a sleeping mixer would silence the story.
  const connect = () => {
    if (!locked) return;
    const mix = mixer();
    const join = () => {
      const source = el.currentSrc || el.src;
      if (gain || !mix || mix.state !== "running" || !source || new URL(source, location.href).origin !== location.origin) return;
      try {
        const node = mix.createGain();
        mix.createMediaElementSource(el).connect(node);
        node.connect(mix.destination);
        gain = node;
        apply();
      } catch { /* It keeps playing at the phone's own volume. */ }
    };
    if (mix?.state === "running") join();
    else void mix?.resume().then(join).catch(() => {});
  };
  apply();
  el.addEventListener?.("play", connect);
  const stop = onVolume(apply);
  return () => {
    stop();
    el.removeEventListener?.("play", connect);
    gain?.disconnect();
  };
}
/** The same, as a React ref callback for elements that come and go. */
const following = new WeakMap<HTMLMediaElement, true>();
export function mediaRef(el: HTMLMediaElement | null) {
  if (!el || following.has(el)) return;
  following.set(el, true);
  const stop = followVolume(el);
  const check = onVolume(() => { if (!el.isConnected) { stop(); check(); } });
}
