import { useEffect, useRef, useState } from "react";
import { translate } from "../lib/bibi";
import { useBahasa } from "../i18n";
import { alamatVideo, sampulVideo, videoTegak } from "../data/video";
import { mediaRef } from "../lib/volume";
import { mediaCors } from "../lib/mediaFile";
import Ikon from "./Ikon";

/** Video pembahasan layar penuh (mendatar, atau tegak untuk video lama). */
export default function PemutarVideo({ soalId, onTutup }: { soalId: string; onTutup: () => void }) {
  const { t, bahasa } = useBahasa();
  const tr = translate(bahasa);
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const tall = videoTegak(soalId);
  const timer = useRef<number>();
  const stopWaiting = () => window.clearTimeout(timer.current);
  const waitForVideo = () => {
    stopWaiting();
    timer.current = window.setTimeout(()=>setFailed(true), 12000);
  };
  useEffect(()=>stopWaiting, []);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onTutup();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onTutup]);
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0B1220]/95 p-3" role="dialog" aria-modal="true" aria-label={t.videoJudul}>
      <button
        type="button"
        onClick={onTutup}
        aria-label={t.masukanTutup}
        className="absolute right-4 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
        style={{ top: "calc(env(safe-area-inset-top, 0px) + 12px)" }}
      >
        <Ikon nama="silang" className="h-6 w-6" tebal={2.5} />
      </button>
      {failed ? <div role="alert" className="grid max-w-xs gap-3 rounded-2xl bg-white p-5 text-center">
        <p>{tr("Videonya belum bisa diputar.", "The video couldn’t play.", "影片暫時無法播放。")}</p>
        <button className="share-action" onClick={()=>{setFailed(false); setAttempt(i=>i+1);}}>{tr("Coba lagi", "Try again", "再試一次")}</button>
      </div> : <video
        key={bahasa + attempt}
        ref={mediaRef}
        crossOrigin={mediaCors()}
        src={alamatVideo(soalId, bahasa)}
        poster={sampulVideo(soalId, bahasa)}
        controls
        autoPlay
        playsInline
        onLoadStart={waitForVideo}
        onWaiting={waitForVideo}
        onPlaying={stopWaiting}
        onCanPlay={stopWaiting}
        onPause={stopWaiting}
        onError={()=>{stopWaiting(); setFailed(true);}}
        className={`max-w-full bg-black shadow-2xl ${tall ? "max-h-[88vh] w-auto rounded-3xl" : "max-h-[80vh] w-[min(100%,1100px,142vh)] rounded-2xl"}`}
        style={{ aspectRatio: tall ? "9 / 16" : "16 / 9" }}
      />}
      <p className="mt-3 text-sm font-semibold text-white/70">{t.videoJudul}</p>
      {!tall && <p className="mt-1 text-center text-sm text-white/70 sm:hidden">{tr("Putar HP-mu supaya gambarnya lebih besar.", "Turn your phone sideways for a bigger picture.", "把手機轉成橫向，畫面會更大。")}</p>}
    </div>
  );
}
