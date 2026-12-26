import { useReadingPreference } from "./ReadingPreference";
import { mediaRef } from "../lib/volume";
import { loadMediaFile } from "../lib/mediaFile";
import { LOAD_TIMEOUT_MS } from "../lib/loading";
import { useEffect, useRef, useState } from "react";
import type { Adventure } from "../data/adventures";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { answerSound } from "./AnswerSound";
import { Pinyin, PinyinSwitch } from "./Pinyin";
import { ucapkan } from "./Suara";
import WordSentence from "./WordSentence";
import Cartoon from "./Cartoon";
import "./AdventurePlayer.css";

export const moviePath = (i:number) => import.meta.env.BASE_URL + "video/mandarin-" + i;
type Phase = "ready" | "playing" | "paused" | "choice" | "done";
const length = 6;

export default function AdventurePlayer({film,english,onFinish}:{
  film:Adventure; english:boolean; onFinish:()=>void;
}) {
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const video = useRef<HTMLVideoElement | null>(null);
  const cursor = useRef(0);
  const [time, setTime] = useState(0);
  const [phase, setPhase] = useState<Phase>("ready");
  const [scene,setScene] = useState(0);
  const [route,setRoute] = useState(0);
  const {shown: pinyin, toggle: togglePinyin} = useReadingPreference();
  const [picked,setPicked] = useState("");
  const [error,setError] = useState(false);
  const [src,setSrc] = useState<string>();
  const [attempt,setAttempt] = useState(0);
  const playbackId = useRef(0);
  const animated = !!film.setting;
  const playing = phase === "playing", quiz = phase === "choice", done = phase === "done";
  const correct = picked === film.words[scene];
  const shift = (film.id + scene * 2) % 3;
  const options = [1,2,0].map(n => film.words[(n+shift)%3]);
  const beforeStart = phase === "ready";
  const chooseRoute = animated && quiz && correct && scene===0;
  const [idMeaning,enMeaning,zhMeaning] = film.meanings[scene];

  // The original Mandarin clips use local blobs for accurate seeking on static hosts.
  useEffect(() => {
    if (animated) return;
    return loadMediaFile(moviePath(film.id)+".mp4", setSrc, () => setError(true));
  }, [film.id, animated, attempt]);

  function failVideo() {
    playbackId.current++;
    video.current?.pause();
    setPhase("paused");
    setError(true);
  }
  function retry() {
    playbackId.current++;
    cursor.current = 0;
    setTime(0);
    setSrc(undefined);
    setError(false);
    setPhase("ready");
    setAttempt(n => n + 1);
  }

  function pause() {
    if (!playing) return;
    playbackId.current++;
    video.current?.pause();
    setPhase("paused");
    window.speechSynthesis?.cancel();
  }

  function start(index:number, resume=false) {
    if (!animated && !src) return;
    setPicked("");
    setScene(index);
    if (!resume) {
      cursor.current=0;
      setTime(0);
      ucapkan(film.words[index],false,!english,undefined,film.id*3+index);
    }
    setPhase("playing");
    const el = video.current;
    if (el) {
      const id = ++playbackId.current;
      try {
        if (!resume) el.currentTime = index*length;
        void el.play().catch(err => {
          if (el !== video.current || id !== playbackId.current || err.name === "AbortError") return;
          if (err.name === "NotAllowedError") setPhase("paused");
          else failVideo();
        });
      } catch { failVideo(); }
    }
  }
  function checkpoint() {
    playbackId.current++;
    video.current?.pause();
    setPhase("choice");
    setTime(length);
  }

  useEffect(() => {
    if (!playing) return;
    const hide = () => { if (document.hidden) pause(); };
    document.addEventListener("visibilitychange",hide);
    const began = performance.now()-cursor.current*1000;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lastTime = video.current?.currentTime;
    let lastProgress = performance.now();
    const timer = window.setInterval(() => {
      const el = video.current;
      if (el && el.currentTime !== lastTime) {
        lastTime = el.currentTime;
        lastProgress = performance.now();
      } else if (el && performance.now() - lastProgress >= LOAD_TIMEOUT_MS) {
        failVideo();
        return;
      }
      if (el && (el.paused || el.seeking)) return;
      const elapsed = el ? el.currentTime - scene*length : (performance.now()-began)/1000;
      cursor.current=Math.max(0,elapsed);
      if (elapsed >= (el?5.7:length)) checkpoint();
      else if (!reduce || !animated) setTime(cursor.current);
    }, animated ? 40 : 85);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange",hide);
    };
  }, [playing,scene,animated]);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  function term(i:number) {
    const [id,en,zh]=film.meanings[i];
    return <WordSentence key={film.words[i]} text={film.words[i]} show={!english && pinyin} english={english}
      term={[id,english?zh:en]} beforeListen={pause} />;
  }
  const progress = scene + (correct?1:0);
  return <article className="cinema adventure">
    <div className="adventure-screen">
      <div className="movie-frame">
        {animated ? <Cartoon film={film} scene={scene} seconds={time} route={route} win={correct}/> :
          <video key={attempt} ref={el=>{video.current=el; mediaRef(el);}} playsInline preload="metadata" poster={moviePath(film.id)+".jpg"} src={src}
            onEnded={checkpoint} onError={failVideo} aria-label={tr(...film.title)} />}
        {!animated && <span className="movie-caption">{quiz || done?"?":term(scene)}</span>}
        {correct && <div className="win-stars" aria-hidden="true">✦ ★ ✦</div>}
      </div>
      <div className="scene-track" aria-hidden="true">{film.words.map((word,i)=>
        <i key={word}><b style={{width:(i<scene||done?100:i===scene?time/length*100:0)+"%"}}/></i>
      )}</div>
    </div>
    <div className="page-text">
      <div className="chapter">
        <small>{tr(...film.title)} · {scene+1}/3</small>
        <span className="earned" aria-label={progress+" / 3"}>{"★".repeat(progress)}{"☆".repeat(3-progress)}</span>
      </div>
      {error ? <div className="tools">
        <p role="status">{tr("Videonya belum bisa diputar.", "The video could not play.", "影片暫時無法播放。")}</p>
        <button type="button" className="soft" onClick={retry}>{tr("Coba lagi", "Try again", "再試一次")}</button>
      </div> :
        done ? <>
          <h2>{tr(...film.ending)}</h2>
          <div className="recap">{film.words.map((word,i)=><span key={word}>{term(i)}</span>)}</div>
          <button className="primary" onClick={()=>{setRoute(0);start(0);}}>↻ {tr("Main lagi","Play again","再玩一次")}</button>
        </> : <>
          <h2 key={scene} className="mission-line">{tr(...film.clues[scene])}</h2>
          {quiz ? <>
            <div className="tools mission-choices">
              {options.map(word => <button type="button" key={word} lang={english?"en":"zh-Hant"}
                aria-pressed={picked===word} disabled={correct} className={"soft "+(picked===word?(correct?"hit":"miss"):"")}
                onClick={()=>{
                  if (picked===word) return;
                  setPicked(word);
                  answerSound(word===film.words[scene]);
                }}>{english?word:<Pinyin text={word} show={pinyin}/>}</button>)}
            </div>
            <div className="choice-result" role="status">
              {picked && (correct ? <>{tr("Tepat!","Nice work!","答對了！")} {term(scene)}</> :
                tr("Coba lagi. Petunjuk","Try again. Hint","再試一次。提示")+" · "+
                (english?tr(idMeaning,"Starts with “"+enMeaning[0]+"”",zhMeaning):tr(idMeaning,enMeaning,zhMeaning)))}
            </div>
          </> : <div className="word-cue">
            {term(scene)}
            {(!english || bahasa!=="en") && <span>{tr(idMeaning,enMeaning,zhMeaning)}</span>}
          </div>}
          {chooseRoute ? <>
            <b className="route-question">{tr("Mau naik apa?","How shall we fly?","要搭什麼出發？")}</b>
            <div className="tools routes">
              {[tr("Awan","Cloud","雲朵"),tr("Pesawat kertas","Paper plane","紙飛機")].map((name,i)=>
                <button className="primary" key={i} onClick={()=>{setRoute(i);start(1);}}>
                  {i===0?"☁️":"✈️"} {name}
                </button>)}
            </div>
          </> : <div className="tools actions">
            {!animated && !src && <button type="button" className="soft" onClick={retry}>{tr("Coba lagi","Try again","再試一次")}</button>}
            {quiz && <button className="soft" onClick={()=>start(scene)}>↻ {tr("Ulangi","Replay","重播")}</button>}
            {quiz ? <button className="primary" disabled={!correct} onClick={()=>{
              if (scene<2) start(scene+1);
              else { setPhase("done"); onFinish(); }
            }}>{scene===2 ? tr("Selesai","Finish","完成") : tr("Lanjut","Next","繼續")} →</button> :
            <button className="primary" disabled={!animated && !src} onClick={()=>playing?pause():start(scene,!beforeStart)}>
              {!animated && !src ? tr("Memuat…","Loading…","載入中…") : playing ? "Ⅱ "+tr("Jeda","Pause","暫停") :
                "▶ "+(beforeStart ? tr("Mulai","Play","播放") : tr("Lanjut","Resume","繼續播放"))}
            </button>}
          </div>}
        </>}
      {!english && <PinyinSwitch active={pinyin} toggle={togglePinyin} />}
    </div>
  </article>;
}
