import { useEffect, useState } from "react";
import { useBahasa } from "../i18n";

// Pengucapan kata/kalimat memakai suara bawaan browser (Web Speech API), tanpa file audio.
const bisa = typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";

function suaraInggris(): SpeechSynthesisVoice | undefined {
  const v = window.speechSynthesis.getVoices();
  const en = v.filter((x) => /^en[-_](US|GB|AU)/i.test(x.lang));
  return en.find((x) => /google|samantha|daniel|karen|natural/i.test(x.name)) ?? en[0] ?? v.find((x) => /^en/i.test(x.lang));
}

function suaraMandarin() {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => /^zh[-_]TW/i.test(v.lang)) ?? voices.find((v) => /^zh[-_](CN|SG|Hans|Hant)/i.test(v.lang));
}

export function ucapkan(teks: string, pelan = false, chinese = false, onError?: () => void) {
  if (!bisa) return;
  const ss = window.speechSynthesis;
  ss.cancel();
  const u = new SpeechSynthesisUtterance(teks);
  u.lang = chinese ? "zh-TW" : "en-US";
  const v = chinese ? suaraMandarin() : suaraInggris();
  u.onerror = (e) => {
    if (!["interrupted", "canceled", "not-allowed"].includes(e.error)) onError?.();
  };
  if (v) u.voice = v;
  u.rate = pelan ? 0.55 : 0.9;
  ss.speak(u);
}

/** Tombol dengarkan + dengarkan pelan. Diputar otomatis sekali saat muncul. */
export default function TombolSuara({ teks, tampilTeks, chinese = false, autoPlay = true, fallback }: { teks: string; tampilTeks?: boolean; chinese?: boolean; autoPlay?: boolean; fallback?: string }) {
  const { t } = useBahasa();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!autoPlay) return;
    const id = setTimeout(() => ucapkan(teks, false, chinese, () => setFailed(true)), 250);
    return () => clearTimeout(id);
  }, [teks, chinese, autoPlay]);
  useEffect(() => () => bisa ? window.speechSynthesis.cancel() : undefined, []);

  if (chinese && (!bisa || failed)) return <p role="status" className="mt-3 text-sm text-redup">{fallback ?? t.tanpaSuara}</p>;
  if (!bisa)
    return (
      <p className="mt-4 rounded-2xl bg-[#FFF7E0] px-4 py-3 text-sm font-semibold text-[#92400E]">
        {t.suaraTidakAda}{" "}
        <b lang="en" className="text-base">
          {teks}
        </b>
      </p>
    );
  return (
    <div className="mt-4 flex items-center gap-3">
      <button
        type="button"
        onClick={() => ucapkan(teks, false, chinese, () => setFailed(true))}
        aria-label={t.suaraDengar}
        title={t.suaraDengar}
        className="speech-play grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-[#2563EB] text-white shadow-[0_4px_0_#1E40AF] transition-transform active:translate-y-[3px] active:shadow-none"
      >
        <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M4 9h3l5-4v14l-5-4H4z" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      <button
        type="button"
        onClick={() => ucapkan(teks, true, chinese, () => setFailed(true))}
        aria-label={t.suaraPelan}
        title={t.suaraPelan}
        className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border-2 border-[#E5E7EB] bg-white text-2xl shadow-[0_3px_0_#E5E7EB] transition-transform active:translate-y-[2px] active:shadow-none"
      >
        <span aria-hidden="true">🐢</span>
      </button>
      {tampilTeks && (
        <span lang="en" className="min-w-0 text-xl font-extrabold text-tinta">
          {teks}
        </span>
      )}
    </div>
  );
}
