import { mediaRef } from "../lib/volume";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import TombolSuara, { ListenButtons } from "./Suara";
import type { StoryAudio } from "./useStoryAudio";
import { LOAD_TIMEOUT_MS } from "../lib/loading";

// Mount one recorder per story line. Audio never enters progress, storage or requests.
export default function Speaking({line,limit=15,oral=false,english=false,quiet=false,onRecorded,narration,retryRecording,children,renderLine}: {
  line:string; limit?:number; oral?:boolean; english?:boolean; quiet?:boolean; onRecorded?:()=>void;
  narration?: StoryAudio; retryRecording?: () => void; children?: ReactNode;
  renderLine?: (controls: { recording: boolean; beforeListen: () => void }) => ReactNode;
}) {
  const tr = translate(useBahasa().bahasa);
  const [phase,setPhase] = useState<"idle"|"asking"|"live"|"processing"|"failed">("idle");
  const [url,setUrl] = useState("");
  const [seconds,setSeconds] = useState(limit);
  const player = useRef<HTMLAudioElement | null>(null);
  const capture = useRef<MediaRecorder>();
  const timer = useRef<number>();
  const deadline = useRef<number>();
  const request = useRef(0);
  const supported = !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined";
  const busy = phase==="asking" || phase==="live" || phase==="processing";

  function stop() {
    window.clearInterval(timer.current);
    const recorder = capture.current;
    if (!recorder) return;
    capture.current = undefined;
    try { if (recorder.state!=="inactive") recorder.stop(); }
    catch { /* A recorder whose input ended may already be stopping. */ }
    finally { recorder.stream.getTracks().forEach(track=>track.stop()); }
  }
  function cancelOrFail(next: "idle" | "failed") {
    request.current++;
    window.clearTimeout(deadline.current);
    stop();
    setPhase(next);
  }
  function finish() {
    const id = request.current;
    setPhase("processing");
    deadline.current = window.setTimeout(() => {
      if (id === request.current) cancelOrFail("failed");
    }, LOAD_TIMEOUT_MS);
    stop();
  }
  useEffect(()=>{
    const leave = () => {
      cancelOrFail("idle");
      setUrl("");
    };
    const hide = () => { if(document.hidden) leave(); };
    document.addEventListener("visibilitychange",hide);
    window.addEventListener("pagehide",leave);
    return ()=>{
      request.current++;
      window.clearTimeout(deadline.current);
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
      deadline.current = window.setTimeout(() => {
        if (id === request.current) cancelOrFail("failed");
      }, LOAD_TIMEOUT_MS);
      stream = await navigator.mediaDevices.getUserMedia({audio:true});
      if (request.current !== id) {
        stream.getTracks().forEach(track=>track.stop());
        return;
      }
      window.clearTimeout(deadline.current);
      const recorder = new MediaRecorder(stream);
      capture.current = recorder;
      const chunks:Blob[] = [];
      recorder.ondataavailable = e=>{if(e.data.size) chunks.push(e.data);};
      recorder.onstop = ()=>{
        if (id!==request.current) return;
        window.clearTimeout(deadline.current);
        stop();
        if (!chunks.length) return setPhase("failed");
        try {
          setUrl(URL.createObjectURL(new Blob(chunks,{type:recorder.mimeType || chunks[0].type})));
          setPhase("idle");
          onRecorded?.();
        } catch {
          setPhase("failed");
        }
      };
      recorder.onerror = ()=>{
        if(id!==request.current) return;
        cancelOrFail("failed");
      };
      recorder.start();
      setPhase("live");
      let left=limit;
      setSeconds(left);
      timer.current = window.setInterval(()=>{
        setSeconds(--left);
        if (!left) finish();
      },1000);
    } catch {
      stream?.getTracks().forEach(track=>track.stop());
      if (request.current===id) cancelOrFail("failed");
    }
  }

  const reading = narration?.mode === "story";
  return <>
  {renderLine?.({recording:busy, beforeListen:() => {
    player.current?.pause();
    if (reading) narration.toggle();
    else if (narration?.mode !== "paused") narration?.stop();
  }})}
  {!oral && <div className="tools">
    {narration && !narration.failed && !narration.loading && <button type="button" data-no-tap className="primary story-play" disabled={busy}
      onClick={()=>{player.current?.pause(); narration.toggle();}}>
      <span aria-hidden="true">{reading ? "Ⅱ" : "▶"}</span>
      {reading ? tr("Jeda cerita","Pause story","暫停故事")
        : narration.mode === "paused" ? tr("Lanjutkan cerita","Resume story","繼續聽故事")
        : narration.source === "device" ? tr("Bacakan cerita dengan suara perangkat", "Read story with device voice", "用裝置語音朗讀故事")
        : tr("Dengarkan cerita","Listen to story","聽故事")}
    </button>}
    {retryRecording && <button type="button" className="soft" disabled={busy} onClick={retryRecording}>
      {tr("Coba lagi rekaman cerita", "Retry story recording", "重試故事錄音")}
    </button>}
    {narration && (narration.failed || narration.loading) && <>
      <p role="status">{narration.failed && narration.source === "device"
        ? tr("Suara perangkat belum bisa diputar. Kamu tetap bisa membaca dan mencoba lagi.", "The device voice couldn't play. You can keep reading or try again.", "裝置語音暫時無法播放。你可以繼續閱讀，或再試一次。")
        : narration.failed
        ? tr("Suara ceritanya belum bisa diputar. Baca sendiri dulu, atau pakai suara perangkat.", "The story recording could not play. You can read along or try the device voice.", "故事錄音暫時無法播放。你可以自己閱讀，或使用裝置語音。")
        : tr("Menyiapkan audio cerita…", "Loading story audio…", "正在載入故事錄音…")}</p>
      {narration.failed && <button type="button" className="soft" disabled={busy} onClick={narration.retry}>{tr("Coba lagi", "Try again", "再試一次")}</button>}
    </>}
    {children}
  </div>}
  <section className="speaking">
    <strong>{tr("Latihan berbicara","Speaking practice","口說練習")}</strong>
    <p>{oral ? tr("Dengarkan dulu rekamanmu sebelum lanjut. Kalau pindah soal, rekamannya terhapus.","Listen back before moving on. Your recording is discarded when you leave this question.","請先聽自己的錄音。離開此題後錄音將刪除。") : quiet || narration?.failed ?
      tr("Baca dengan lantang. Putar ulang rekamanmu sebelum pindah halaman. Setelah itu, rekaman akan dihapus.",
        "Read aloud. Play your clip back before you leave this page. It will then be deleted.",
        "請大聲朗讀。換頁前可以回聽錄音，換頁後錄音就會刪除。") : english ?
      tr("Dengarkan, lalu tirukan! Bandingkan suaramu dulu, soalnya rekaman terhapus kalau pindah halaman.",
        "Listen, repeat, then compare your pronunciation. Your clip disappears when you leave this line.",
        "聆聽、跟讀，再比較發音。離開這一句就會刪除錄音。") :
      tr("Dengarkan, tirukan, lalu bandingkan nadanya. Rekamanmu cuma ada di sini dan terhapus kalau pindah halaman.",
      "Listen, repeat and compare tones. Your clip stays on this device and disappears when you leave the line.",
      "聆聽、跟讀，再比較聲調。錄音只留在本機，離開這一句就會刪除。")}</p>
    <div className="tools">
      {!oral && !quiet && <fieldset disabled={busy} onClick={()=>player.current?.pause()}>
        {narration && (!narration.failed || narration.source === "device") ? <ListenButtons play={narration.replay}/> :
          <TombolSuara teks={line} chinese={!english} autoPlay={!busy && !url && phase!=="failed" && !document.hidden} />}
      </fieldset>}
      {supported && (phase==="live" ? <button className="record live" onClick={finish}>
        ■ {tr("Berhenti","Stop","停止")} · {seconds}s
      </button> : <button className="record" disabled={busy} onClick={record}>
        {phase === "asking" ? tr("Menunggu izin mikrofon…", "Waiting for microphone permission…", "等待麥克風權限…")
          : phase === "processing" ? tr("Menyiapkan rekaman…", "Preparing recording…", "正在準備錄音…")
          : phase === "failed" ? tr("Coba lagi", "Try again", "再試一次")
          : url ? "↻ "+tr("Ulangi","Record again","重錄") : "● "+tr("Rekam","Record","錄音")+" · "+limit+"s"}
      </button>)}
      {(phase==="asking" || phase==="processing") && <>
        <button type="button" className="soft" onClick={() => { cancelOrFail("idle"); void record(); }}>{tr("Coba lagi", "Try again", "再試一次")}</button>
        <button type="button" className="soft" onClick={() => cancelOrFail("idle")}>{tr("Batal","Cancel","取消")}</button>
      </>}
    </div>
    {(!supported || phase==="failed") && <p role="status">{tr("Mikrofonnya belum bisa dipakai. Baca keras-keras saja, yuk!",
      "Microphone unavailable. You can still read aloud and continue.", "無法使用麥克風。可以直接朗讀並繼續。")}</p>}
    {url && <div className="my-voice" ref={clip}>
      <audio controls controlsList="nodownload" ref={el=>{player.current=el; mediaRef(el);}} src={url} onPlay={()=>{narration?.stop(); window.speechSynthesis?.cancel();}}
        aria-label={tr("Suaraku","My recording","我的錄音")}/>
      <button className="soft" onClick={()=>setUrl("")}>{tr("Hapus","Delete","刪除")}</button>
    </div>}
  </section>
  </>;
}
