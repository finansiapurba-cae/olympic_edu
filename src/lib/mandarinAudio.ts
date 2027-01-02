import { mediaCors } from "./mediaFile";
import recorded from "../data/mandarinAudio.json";
import type { Bahasa } from "../types";
import { followVolume, mixer, onVolume, voiceGain, volumeLocked } from "./volume";

// The course's words and sentences have recordings, because many computers have no
// Mandarin voice and stay silent. scripts/check-courses.mjs checks the list and the files.
const ids = new Set<string>(recorded);

/** FNV-1a of the text: the recording's file name in public/sounds/zh, and for Bibi's video lines in id and en. */
export function recordingId(text: string) {
  let hash = 0x811c9dc5;
  for (const byte of new TextEncoder().encode(text)) hash = Math.imul(hash ^ byte, 0x01000193) >>> 0;
  return hash.toString(16).padStart(8, "0");
}
export const hasRecording = (text: string) => ids.has(recordingId(text));
const address = (id: string) => import.meta.env.BASE_URL + "sounds/" + id + ".mp3";

const files = new Map<string, Promise<ArrayBuffer>>();
function load(id: string) {
  let file = files.get(id);
  if (!file) {
    file = fetch(address(id)).then(r => {
      if (!r.ok) throw Error("Recording unavailable");
      return r.arrayBuffer();
    });
    file.catch(() => files.delete(id));
    files.set(id, file);
  }
  return file;
}

/** Fetches recordings ahead of a tap, so they start without a wait. */
export function prepareRecordings(texts: string[]) {
  if (typeof fetch === "undefined" || location.protocol === "file:" || !voiceGain()) return;
  for (const text of texts) if (hasRecording(text)) void load("zh/" + recordingId(text)).catch(() => {});
}

/** Every Indonesian and English line in the topic videos has a recording, see scripts/film-voices. */
export function prepareLines(lines: { text: string; lang: Bahasa }[]) {
  prepareRecordings(lines.filter(line => line.lang === "zh").map(line => line.text));
  if (location.protocol === "file:" || !voiceGain()) return;
  for (const { text, lang } of lines) if (lang !== "zh") void load(lang + "/" + recordingId(text)).catch(() => {});
}

/** Said when someone tries the volume. */
export const bibiHello = { id: "Halo, aku Bibi!", en: "Hello, I am Bibi!" };

let stopCurrent: (() => void) | undefined;
export const stopRecording = () => stopCurrent?.();
onVolume(() => { if (!voiceGain()) stopRecording(); });

/** Plays one recording, replacing any other. `failed` runs if it cannot be played. */
export function playRecording(text: string, slow: boolean, failed: () => void, ended?: () => void, lang: Bahasa = "zh") {
  stopRecording();
  let live = true;
  let release = () => {};
  const stop = () => {
    if (!live) return;
    live = false;
    if (stopCurrent === stop) stopCurrent = undefined;
    release();
  };
  stopCurrent = stop;
  const finish = (next?: () => void) => { if (live) { stop(); next?.(); } };
  const id = lang + "/" + recordingId(text);

  // An audio element keeps the pitch when it slows down. The mixer cannot, but it can
  // follow the volume on iPhones and play after a delay, so it handles normal speed.
  const element = () => {
    const el = new Audio();
    el.crossOrigin = mediaCors() ?? null;
    el.src = address(id);
    el.playbackRate = slow ? .7 : 1;
    const unfollow = followVolume(el);
    release = () => { el.onended = el.onerror = null; el.pause(); unfollow(); };
    el.onended = () => finish(ended);
    el.onerror = () => finish(failed);
    void el.play().catch(() => finish(failed));
  };
  const context = slow && !volumeLocked() ? undefined : mixer();
  if (slow || !context) { element(); return stop; }

  void (async () => {
    const buffer = await context.decodeAudioData((await load(id)).slice(0));
    if (context.state !== "running") {
      await Promise.race([context.resume(), new Promise(done => setTimeout(done, 400))]);
    }
    if (!live) return;
    if ((context.state as string) !== "running") throw Error("Audio is still locked");
    const source = context.createBufferSource(), gain = context.createGain();
    source.buffer = buffer;
    gain.gain.value = voiceGain();
    source.connect(gain).connect(context.destination);
    const unfollow = onVolume(() => { gain.gain.value = voiceGain(); });
    release = () => { unfollow(); source.onended = null; try { source.stop(); } catch { /* Already finished. */ } gain.disconnect(); };
    source.onended = () => finish(ended);
    source.start();
  })().catch(() => finish(failed));
  return stop;
}
