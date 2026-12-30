import { useEffect, useRef, useState } from "react";
import { translate } from "../lib/bibi";
import { useBahasa } from "../i18n";
import { bisa, ucapkan, voiceIsOff } from "./Suara";
import { SoundButton } from "./SoundPanel";

/** Never allocate an attempt until the learner confirms the sample or opts in to text. */
export default function SoundCheck({chinese=false,start,cancel}:{
  chinese?: boolean; start:(reading:boolean)=>void; cancel:()=>void;
}) {
  const tr=translate(useBahasa().bahasa);
  const [stage,setStage]=useState<"ready"|"testing"|"error"|"heard">(bisa?"ready":"error");
  const stop=useRef<()=>void>();
  const timer=useRef<number>();
  const title=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{
    title.current?.focus();
    return ()=>{window.clearTimeout(timer.current);stop.current?.();};
  },[]);
  function sample() {
    stop.current?.();
    window.clearTimeout(timer.current);
    const fail=()=>{window.clearTimeout(timer.current);setStage("error");};
    if(!bisa||voiceIsOff()) return fail();
    setStage("testing");
    timer.current=window.setTimeout(()=>{stop.current?.();fail();},8500);
    try {
      stop.current=ucapkan(chinese?"你好，我是比比。":"Hello, I'm Bibi.",false,chinese,fail,0,{
        ended:()=>{window.clearTimeout(timer.current);setStage("heard");}, interrupted:fail
      });
    } catch {fail();}
  }
  return <section className="sound-check mx-auto my-4 grid max-w-md gap-4 rounded-3xl border-2 border-sky-100 bg-white p-5 text-tinta">
    <div className="flex items-center justify-between gap-2">
      <h2 tabIndex={-1} ref={title} className="text-xl font-extrabold outline-none">{tr("Cek suara","Sound check","檢查聲音")}</h2>
      <SoundButton/>
    </div>
    <p>{tr("Waktu belum berjalan. Coba dengarkan Bibi dulu.","The timer hasn’t started. Listen to Bibi first.","尚未開始計時。請先試聽 Bibi 的聲音。")}</p>
    <button type="button" onClick={sample} disabled={stage==="testing"} className="rounded-2xl bg-sky-100 px-4 py-3 font-extrabold text-sky-900">
      {stage==="testing"?tr("Memutar…","Playing…","播放中…"):stage==="ready"?tr("Putar contoh","Play sample","播放範例"):tr("Coba lagi","Try again","再試一次")}
    </button>
    <div role="status" className="empty:hidden">
      {stage==="error" && tr("Suara belum tersedia. Periksa pengaturan atau gunakan teks.","Audio is unavailable. Check your sound settings or use reading mode.","無法播放。請檢查聲音設定或使用閱讀模式。")}
      {stage==="heard" && <button type="button" onClick={()=>start(false)} className="w-full rounded-2xl bg-emerald-700 px-4 py-3 font-bold text-white">
        {tr("Terdengar, mulai tes","I heard it · Start test","聽到了，開始測驗")}</button>}
    </div>
    <div className="rounded-2xl bg-amber-50 p-3">
      <p className="text-sm">{tr("Mode baca menampilkan teks rekaman. Hasil ditandai dengan bantuan.","Reading mode shows the transcript and marks your attempt as assisted.","閱讀模式會顯示文字稿，成績會標示為輔助練習。")}</p>
      <button type="button" onClick={()=>start(true)} className="start-reading mt-2 w-full rounded-xl bg-amber-200 p-3 font-extrabold text-amber-950">
        {tr("Mulai dengan mode baca","Start in reading mode","開始閱讀模式")}</button>
    </div>
    <button type="button" onClick={cancel} className="p-2 font-bold">{tr("Kembali","Back","返回")}</button>
  </section>;
}
