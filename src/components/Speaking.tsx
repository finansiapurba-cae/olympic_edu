import { mediaRef } from "../lib/volume";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import TombolSuara, { ListenButtons } from "./Suara";
import type { StoryAudio } from "./useStoryAudio";

// Mount one recorder per story line. Audio never enters progress, storage or requests.
export default function Speaking({line,limit=15,oral=false,english=false,onRecorded,narration,children,renderLine}: {
  line:string; limit?:number; oral?:boolean; english?:boolean; onRecorded?:()=>void;
  narration?: StoryAudio; children?: ReactNode;
  renderLine?: (controls: { recording: boolean; beforeListen: () => void }) => ReactNode;
}) {
  const tr = translate(useBahasa().bahasa);
  const [phase,setPhase] = useState<"idle"|"asking"|"live"|"processing"|"failed">("idle");
  const [url,setUrl] = useState("");
  const [seconds,setSeconds] = useState(limit);
  const player = useRef<HTMLAudioElement | null>(null);
  const capture = useRef<MediaRecorder>();
  const timer = useRef<number>();
  const request = useRef(0);
  const supported = !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined";
  const busy = phase==="asking" || phase==="live" || phase==="processing";

  function stop() {
    window.clearInterval(timer.current);
    const recorder = capture.current;
    if (!recorder) return;
    capture.current = undefined;
    try { if (recorder.state!=="inactive") recorder.stop(); }
    finally { recorder.stream.getTracks().forEach(track=>track.stop()); }
  }
  useEffect(()=>{
    const leave = () => {
      request.current++;
      stop();
      setPhase("idle");
      setUrl("");
    };
    const hide = () => { if(document.hidden) leave(); };
    document.addEventListener("visibilitychange",hide);
    window.addEventListener("pagehide",leave);
    return ()=>{
      request.current++;
      stop();
      document.removeEventListener("visibilitychange",hide);
      window.removeEventListener("pagehide",leave);
    };
  },[]);
  useEffect(()=>()=>{if(url) URL.revokeObjectURL(url);},[url]);
  // The fixed page buttons can cover a new clip on a phone.
  const clip = useRef<HTMLDivElement>(null);
  useEffect(()=>{if(url) clip.current?.scrollIntoView({block:"center"});},[url]);

  async function record() {
    const id = ++request.current;
    narration?.stop();
    window.speechSynthesis?.cancel();
    player.current?.pause();
    setPhase("asking");
    setUrl("");
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({audio:true});
      if (request.current !== id) {
        stream.getTracks().forEach(track=>track.stop());
        return;
      }
      const recorder = new MediaRecorder(stream);
      capture.current = recorder;
      const chunks:Blob[] = [];
      recorder.ondataavailable = e=>{if(e.data.size) chunks.push(e.data);};
      recorder.onstop = ()=>{
        if (id!==request.current) return;
        stop();
        if (!chunks.length) return setPhase("failed");
        setUrl(URL.createObjectURL(new Blob(chunks,{type:recorder.mimeType || chunks[0].type})));
        onRecorded?.();
        setPhase("idle");
      };
      recorder.onerror = ()=>{
        if(id!==request.current) return;
        request.current++;
        stop();
        setPhase("failed");
      };
      recorder.start();
      setPhase("live");
      let left=limit;
      setSeconds(left);
      timer.current = window.setInterval(()=>{
        setSeconds(--left);
        if (!left) {setPhase("processing");stop();}
      },1000);
    } catch {
      stream?.getTracks().forEach(track=>track.stop());
      if (request.current===id) {stop();setPhase("failed");}
    }
  }

  const reading = narration?.mode === "story";
  return <>
  {renderLine?.({recording:busy, beforeListen:() => {
    player.current?.pause();
    if (reading) narration.toggle();
    else if (narration?.mode === "line") narration.stop();
  }})}
  {!oral && <div className="tools">
    {narration && <button type="button" data-no-tap className="primary story-play" disabled={busy}
      onClick={()=>{player.current?.pause(); narration.toggle();}}>
      <span aria-hidden="true">{reading ? "Ⅱ" : "▶"}</span>
      {reading ? tr("Jeda cerita","Pause story","暫停故事")
        : narration.mode === "paused" ? tr("Lanjutkan cerita","Resume story","繼續聽故事")
        : tr("Dengarkan cerita","Listen to story","聽故事")}
    </button>}
    {children}
  </div>}
  <section className="speaking">
    <strong>{tr("Latihan berbicara","Speaking practice","口說練習")}</strong>
    <p>{oral ? tr("Putar ulang sebelum lanjut. Rekaman dihapus saat berpindah soal.","Listen back before moving on. Your recording is discarded when you leave this question.","請先聽自己的錄音。離開此題後錄音將刪除。") : english ?
      tr("Dengar dan tirukan. Bandingkan pelafalanmu sebelum berpindah halaman dan rekaman dihapus.",
        "Listen, repeat, then compare your pronunciation. Your clip disappears when you leave this line.",
        "聆聽、跟讀，再比較發音。離開這一句就會刪除錄音。") :
      tr("Dengar, tirukan, lalu bandingkan nada. Rekaman tetap di sini dan dihapus saat pindah halaman.",
      "Listen, repeat and compare tones. Your clip stays on this device and disappears when you leave the line.",
      "聆聽、跟讀，再比較聲調。錄音只留在本機，離開這一句就會刪除。")}</p>
    <div className="tools">
      {!oral && <fieldset disabled={busy} onClick={()=>player.current?.pause()}>
        {narration ? <ListenButtons play={narration.replay}/> :
          <TombolSuara teks={line} chinese={!english} autoPlay={!busy && !url && phase!=="failed" && !document.hidden} />}
      </fieldset>}
      {supported && (phase==="live" ? <button className="record live" onClick={()=>{setPhase("processing");stop();}}>
        ■ {tr("Berhenti","Stop","停止")} · {seconds}s
      </button> : <button className="record" disabled={busy} onClick={record}>
        {busy ? "…" : url ? "↻ "+tr("Ulangi","Record again","重錄") : "● "+tr("Rekam","Record","錄音")+" · "+limit+"s"}
      </button>)}
    </div>
    {(!supported || phase==="failed") && <p role="status">{tr("Mikrofon tidak tersedia. Tetap bisa membaca dengan lantang.",
      "Microphone unavailable. You can still read aloud and continue.", "無法使用麥克風。可以直接朗讀並繼續。")}</p>}
    {url && <div className="my-voice" ref={clip}>
      <audio controls controlsList="nodownload" ref={el=>{player.current=el; mediaRef(el);}} src={url} onPlay={()=>{narration?.stop(); window.speechSynthesis?.cancel();}}
        aria-label={tr("Suaraku","My recording","我的錄音")}/>
      <button className="soft" onClick={()=>setUrl("")}>{tr("Hapus","Delete","刪除")}</button>
    </div>}
  </section>
  </>;
}
