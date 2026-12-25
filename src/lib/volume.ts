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

/** Keeps a story, recording or video at the chosen loudness. Returns a clean-up function. */
export function followVolume(el: HTMLMediaElement) {
  const apply = () => { el.volume = voiceGain(); el.muted = voiceGain() === 0; };
  apply();
  return onVolume(apply);
}
/** The same, as a React ref callback for elements that come and go. */
const following = new WeakMap<HTMLMediaElement, true>();
export function mediaRef(el: HTMLMediaElement | null) {
  if (!el || following.has(el)) return;
  following.set(el, true);
  const stop = followVolume(el);
  const check = onVolume(() => { if (!el.isConnected) { stop(); check(); } });
}
