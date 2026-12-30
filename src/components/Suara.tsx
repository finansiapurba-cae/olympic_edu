import { useEffect, useRef, useState, type ReactNode } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import type { Bahasa, Soal } from "../types";
import { chooseSpeaker, mandarinSettings, mandarinVoices, voicePreference } from "../lib/mandarinVoice";
import { voiceGain } from "../lib/volume";
import { hasRecording, playRecording, stopRecording } from "../lib/mandarinAudio";

/** Told when someone asks to hear something while the voice is switched off. */
const silentListeners = new Set<() => void>();
export const onSilent = (fn: () => void) => { silentListeners.add(fn); return () => { silentListeners.delete(fn); }; };
export const voiceIsOff = () => {
  if (voiceGain()) return false;
  silentListeners.forEach(fn => fn());
  return true;
};

// Pengucapan kata/kalimat memakai suara bawaan browser (Web Speech API), tanpa file audio.
export const bisa = typeof window !== "undefined" && !!window.speechSynthesis && typeof SpeechSynthesisUtterance !== "undefined";

/** Listening questions use the recorded course words, so they only need the voice to be switched on. */
export const bisaDengarMandarin = () => voiceGain() > 0;

function suaraInggris(): SpeechSynthesisVoice | undefined {
  const en = window.speechSynthesis.getVoices().filter(v => /^en(?:[-_]|$)/i.test(v.lang));
  return en.find(v => /natural|enhanced|premium|neural/i.test(v.name))
    ?? en.find(v => /samantha|daniel|karen|google/i.test(v.name))
    ?? en.find(v => v.default) ?? en[0];
}

let lastText = "";
let speakerTurn = -1;
let speechId = 0;

export function utterance(teks: string, lang: Bahasa, pelan: boolean, turn?: number) {
  const ss = window.speechSynthesis;
  const u = new SpeechSynthesisUtterance(teks);
  u.lang = lang === "zh" ? "zh-TW" : lang === "id" ? "id-ID" : "en-US";
  if (lang === "zh") {
    const settings = voicePreference();
    const voices = mandarinVoices(ss.getVoices());
    if (turn === undefined && lastText !== teks) {
      lastText = teks;
      speakerTurn++;
    }
    const selected = chooseSpeaker(voices, settings, turn ?? Math.max(0,speakerTurn));
    if (selected) {
      u.voice = selected;
      u.lang = selected.lang.replace(/_/g, "-");
    }
    Object.assign(u, mandarinSettings(teks, pelan, settings.tone));
  } else {
    const v = lang === "id" ? ss.getVoices().find(v => /^id([-_]|$)/i.test(v.lang)) : suaraInggris();
    if (v) u.voice = v;
    u.rate = pelan ? 0.55 : 0.9;
  }
  u.volume = voiceGain();
  return u;
}

/** Recordings are the default. A voice the learner picked from this device still wins. */
export function usesRecording(teks: string) {
  if (!hasRecording(teks)) return false;
  if (!bisa) return true;
  const { voice, speaker } = voicePreference();
  return (!voice && speaker === "both") || !mandarinVoices(window.speechSynthesis.getVoices()).length;
}

/** Without any Chinese voice, browsers skip the characters in silence instead of reporting an error. */
export function noChineseVoice() {
  const voices = window.speechSynthesis.getVoices();
  return voices.length > 0 && !voices.some(v => /^(zh|cmn|yue)/i.test(v.lang));
}

/** Changes whenever something new starts or stops speaking. */
export const speechTurn = () => speechId;

export function stopSpeaking() {
  speechId++;
  stopRecording();
  if (bisa) window.speechSynthesis.cancel();
}

interface SpeechEvents {
  started?: () => void;
  boundary?: (character: number) => void;
  ended: () => void;
  interrupted: () => void;
}

export function ucapkan(teks: string, pelan = false, chinese = false, onError?: () => void, turn?: number, events?: SpeechEvents) {
  // Story narration needs device word boundaries for pause and resume. Course words use recordings.
  if (!events && chinese && usesRecording(teks)) {
    stopSpeaking();
    if (voiceIsOff()) return;
    const mine = speechId;
    let stop = playRecording(teks, pelan, () => {
      if (mine === speechId) stop = speakWithDevice(teks, pelan, chinese, onError, turn) ?? (() => {});
    });
    return () => stop();
  }
  return speakWithDevice(teks, pelan, chinese, onError, turn, events);
}

function speakWithDevice(teks: string, pelan: boolean, chinese: boolean, onError?: () => void, turn?: number, events?: SpeechEvents) {
  if (!bisa) { onError?.(); return; }
  stopSpeaking();
  const id = speechId;
  const ss = window.speechSynthesis;
  if (voiceIsOff()) return;
  if (chinese && noChineseVoice()) { onError?.(); return; }
  const u = utterance(teks, chinese ? "zh" : "en", pelan, turn);
  if (events) {
    u.onstart = () => { if (id === speechId) events.started?.(); };
    u.onboundary = e => { if (id === speechId && e.name === "word") events.boundary?.(e.charIndex); };
    u.onend = () => { if (id === speechId) events.ended(); };
  }
  u.onerror = (e) => {
    if (id !== speechId) return;
    if (["interrupted", "canceled"].includes(e.error)) events?.interrupted();
    else onError?.();
  };
  ss.speak(u);
  // A card can close after a different word or a new page has already started.
  return () => {
    if (id !== speechId) return;
    speechId++;
    ss.cancel();
  };
}

/** Reads a tapped option in a Chinese question. Meanings are not Chinese, and in a listening question the sound is the answer. */
export function sebutPilihan(soal: Soal, teks: string, dijawab = false) {
  if (soal.mapel !== "zh" || soal.pola === "baca" || (soal.pola === "dengar" && !dijawab)) return;
  ucapkan(teks, false, true);
}

/** Says a short word right after a tap. Stays quiet when the voice is switched off. */
export function katakan(teks: string, bahasa: Bahasa) {
  if (!bisa || !voiceGain()) return;
  stopSpeaking();
  window.speechSynthesis.speak(utterance(teks, bahasa, false, 0));
}

/** Reads Chinese lines one after another with the same voice. onLine gets the line being read, then null at the end. */
export function bacakan(lines: string[], onLine: (n: number | null) => void, onError: () => void) {
  if (!bisa) return;
  stopSpeaking();
  const id = speechId;
  const ss = window.speechSynthesis;
  if (voiceIsOff()) return;
  if (noChineseVoice()) { onError(); return; }
  const next = (n: number) => {
    if (id !== speechId) return;
    if (n >= lines.length) return onLine(null);
    onLine(n);
    const u = utterance(lines[n], "zh", false, 0);
    u.onend = () => next(n + 1);
    u.onerror = (e) => {
      if (id !== speechId) return;
      onLine(null);
      if (!["interrupted", "canceled"].includes(e.error)) onError();
    };
    ss.speak(u);
  };
  next(0);
  return () => {
    onLine(null);
    if (id !== speechId) return;
    speechId++;
    ss.cancel();
  };
}

/** Tombol dengarkan + dengarkan pelan. Diputar otomatis sekali saat muncul. */
export default function TombolSuara({ teks, tampilTeks, chinese = false, autoPlay = true, fallback }: { teks: string; tampilTeks?: ReactNode; chinese?: boolean; autoPlay?: boolean; fallback?: ReactNode }) {
  const { t, bahasa } = useBahasa();
  const [failed, setFailed] = useState(false);
  const pending = useRef<number>();
  function play(slow: boolean) {
    window.clearTimeout(pending.current);
    setFailed(false);
    ucapkan(teks, slow, chinese, () => setFailed(true));
  }
  useEffect(() => {
    setFailed(false);
    if (!autoPlay) return;
    const scheduled = speechId;
    pending.current = window.setTimeout(() => {
      if (scheduled === speechId && voiceGain()) ucapkan(teks, false, chinese, () => setFailed(true));
    }, 250);
    return () => window.clearTimeout(pending.current);
  }, [teks, chinese, autoPlay]);
  useEffect(() => stopSpeaking, []);

  if (chinese && !bisa && !hasRecording(teks)) return <p role="status" className="mt-3 text-sm text-redup">{fallback ?? t.tanpaSuara}</p>;
  if (!bisa && !chinese)
    return (
      <div className="mt-4 rounded-2xl bg-[#FFF7E0] px-4 py-3 text-sm font-semibold text-[#92400E]">
        {t.suaraTidakAda}{" "}
        {tampilTeks && <b lang="en" className="text-base">{tampilTeks}</b>}
      </div>
    );
  return (
    <ListenButtons play={play}>
      {failed && <p role="status" className="w-full text-sm text-redup">{fallback ?? (chinese ? t.tanpaSuara :
        translate(bahasa)("Suara Inggrisnya belum ada di perangkat ini.", "English audio is unavailable on this device.", "此裝置目前無法播放英文語音。"))}</p>}
      {tampilTeks && (
        <span lang="en" className="min-w-0 text-xl font-extrabold text-tinta">
            {tampilTeks}
        </span>
      )}
    </ListenButtons>
  );
}

export function SpeakerIcon() {
  return <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M4 9h3l5-4v14l-5-4H4z" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>;
}

export function ListenButtons({ play, children }: { play: (slow: boolean) => void; children?: ReactNode }) {
  const { t } = useBahasa();
  return (
    <div data-no-tap className="mt-4 flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => play(false)}
        aria-label={t.suaraDengar}
        title={t.suaraDengar}
        className="speech-play grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-[#2563EB] text-white shadow-[0_4px_0_#1E40AF] transition-transform active:translate-y-[3px] active:shadow-none"
      >
        <SpeakerIcon />
      </button>
      <button
        type="button"
        onClick={() => play(true)}
        aria-label={t.suaraPelan}
        title={t.suaraPelan}
        className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border-2 border-[#E5E7EB] bg-white text-2xl shadow-[0_3px_0_#E5E7EB] transition-transform active:translate-y-[2px] active:shadow-none"
      >
        <span aria-hidden="true">🐢</span>
      </button>
      {children}
    </div>
  );
}
