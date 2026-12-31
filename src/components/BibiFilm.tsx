import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import type { Unit } from "../lib/jalur";
import { cutCount, cutSeconds, filmPlan } from "../lib/theoryFilm";
import { filmScript, spoken, type Line } from "../lib/filmScript";
import { mixer, voiceGain, onVolume } from "../lib/volume";
import { playRecording, prepareLines } from "../lib/mandarinAudio";
import { loadMediaFile, MEDIA_WAIT_MS } from "../lib/mediaFile";
import { acak } from "../lib/util";
import type { Mapel } from "../types";
import { Pinyin, PinyinSwitch } from "./Pinyin";
import { bisa, noChineseVoice, stopSpeaking, usesRecording, utterance, SpeakerIcon } from "./Suara";
import { answerSound } from "./AnswerSound";
import Ikon from "./Ikon";
import "./BibiFilm.css";

type State = "playing"|"paused"|"predict"|"finished"|"error";

function Caption({line,show}:{line:Line;show:boolean}){
  if(line.lang==="zh") return <Pinyin text={line.text} show={show}/>;
  return <span lang={line.lang}>{line.text.split(/(\p{Script=Han}+)/gu).map((part,i)=>
    i%2?<Pinyin key={i} text={part} show={show}/>:part)}</span>;
}

export default function BibiFilm({unit,subject,pinyin,toggle,close,practice,watched}:{
  unit:Unit;subject:Mapel;pinyin:boolean;toggle:()=>void;close:()=>void;practice:()=>void;watched:()=>void;
}){
  const {t,bahasa}=useBahasa();
  const tr=translate(bahasa);
  const dialog=useRef<HTMLDialogElement>(null);
  const film=useMemo(()=>filmPlan(unit,subject),[unit,subject]);
  const script=useMemo(()=>filmScript(film,bahasa),[film,bahasa]);
  const options=useMemo(()=>acak(script.choices),[script]);
  const track=useRef<HTMLVideoElement>(null);
  const cursor=useRef(0);
  const [cut,setCut]=useState(0);
  const [state,setState]=useState<State>("playing");
  const [slow,setSlow]=useState(false);
  const [canSpeak,setCanSpeak]=useState(voiceGain()>0);
  const [sound,setSound]=useState(true);
  const voiced=canSpeak && sound;
  useEffect(()=>onVolume(()=>setCanSpeak(voiceGain()>0)),[]);
  const [silent,setSilent]=useState(false);
  const [wrong,setWrong]=useState("");
  const [replay,setReplay]=useState(0);
  const [loading,setLoading]=useState(true);
  const chinese=subject==="zh";
  const playing=state==="playing", predicting=state==="predict", finished=state==="finished";
  const waiting=state==="error";
  const chapters=[
    tr("Kenalan dulu","Meet the idea","認識概念"),
    tr("Lihat baik-baik","Look closely","仔細看看"),
    tr("Ikuti Bibi","Follow Bibi","跟著比比"),
    tr("Ini hasilnya","See how it works","看看結果"),
    tr("Coba tebak","Make a guess","猜猜看"),
    tr("Jawabannya","The answer","揭曉答案")
  ];
  const lines=script.cuts[cut];

  function jump(n:number,play=true){
    cursor.current=n*cutSeconds;
    setCut(n);setWrong("");setReplay(x=>x+1);
    setState(play?"playing":"paused");
  }
  function pause(){
    if(!playing)return;
    const time=track.current?.currentTime??0;
    cursor.current=Math.max(cut*cutSeconds,Math.min(time,(cut+1)*cutSeconds-.15));
    setState("paused");
  }
  function playPause(){
    if(playing)pause();
    else if(predicting)jump(5);
    else if(finished)jump(0);
    else setState("playing");
  }
  function pick(text:string){
    const right=text===script.answer;
    answerSound(right);
    if(right)jump(5);
    else setWrong(text);
  }
  useLayoutEffect(()=>{
    const node=dialog.current!;
    const before=document.body.style.overflow;
    document.body.style.overflow="hidden";
    node.showModal();
    // Phones only let sound start from a tap, and this still runs inside the one that opened the video.
    mixer();
    return ()=>{node.close();document.body.style.overflow=before};
  },[]);
  useEffect(()=>{
    const hide=()=>{if(document.hidden)pause()};
    document.addEventListener("visibilitychange",hide);
    return ()=>document.removeEventListener("visibilitychange",hide);
  });

  // Load one small clip on demand. A blob keeps chapter seeking accurate on
  // hosts that send the entire MP4 even when a byte range is requested.
  const [attempt,setAttempt]=useState(0);
  useEffect(()=>{
    const video=track.current!;
    const source=import.meta.env.BASE_URL+"theory/"+unit.id+".mp4";
    return loadMediaFile(source, url=>{video.src=url}, ()=>setState("error"));
  },[unit.id,attempt]);

  useEffect(()=>prepareLines(script.cuts.slice(cut,cut+2).flatMap(spoken)),[script,cut]);

  // A clip may finish its movement before a slow voice finishes the line.
  // Hold its last frame until BOTH the picture and the explanation are done.
  useEffect(()=>{
    const video=track.current!;
    if(!playing)return;
    const queue=spoken(lines);
    const end=(cut+1)*cutSeconds;
    const start=cursor.current;
    let cancelled=false, pictureDone=false, voiceDone=!voiced, started=false, advanced=false;
    let frame=0, watch=0,loadTimer=0;
    let lastTime=-1, lastProgress=performance.now();
    let voice:SpeechSynthesisUtterance|undefined;
    let stopVoice=()=>{};
    const estimate=queue.reduce((sum,line)=>sum+(line.lang==="zh"?line.text.length*.31:line.text.split(/\s+/).length*.4)+.15,0);
    function finish(){
      if(cancelled||advanced||!pictureDone||!voiceDone)return;
      advanced=true;
      if(cut===4)setState("predict");
      else if(cut===cutCount-1){setState("finished");watched()}
      else jump(cut+1);
    }
    function speak(i:number){
      if(cancelled)return;
      window.clearTimeout(watch);
      if(i>=queue.length){voiceDone=true;finish();return}
      const line=queue[i];
      const longest=Math.max(7000,3600+line.text.length*(line.lang==="zh"?690:170)*(slow?1.6:1));
      if(line.lang==="zh"&&!usesRecording(line.text))return speakWithDevice(i,longest);
      // Bibi's own recordings come first. The device voice steps in when one cannot load.
      let settled=false;
      const settle=(next:()=>void)=>()=>{if(!settled&&!cancelled){settled=true;window.clearTimeout(watch);stopVoice();next()}};
      const instead=settle(()=>speakWithDevice(i,longest));
      watch=window.setTimeout(instead,longest);
      stopVoice=playRecording(line.text,slow,instead,settle(()=>speak(i+1)),line.lang);
    }
    function speakWithDevice(i:number,longest:number){
      const line=queue[i];
      function failed(){
        if(cancelled||voiceDone)return;
        setSilent(true);
        speak(i+1);
      }
      if(!bisa||(line.lang==="zh"&&noChineseVoice()))return failed();
      try{
        const u=utterance(line.text,line.lang,slow,cut);
        voice=u;
        u.onend=()=>{if(voice===u)speak(i+1)};
        u.onerror=()=>{if(voice===u)failed()};
        watch=window.setTimeout(()=>{
          if(cancelled||voice!==u)return;
          voice=undefined;
          window.speechSynthesis.cancel();failed();
        },longest);
        window.speechSynthesis.speak(u);
      }catch{failed()}
    }
    function step(){
      if(cancelled)return;
      if(video.currentTime!==lastTime){lastTime=video.currentTime;lastProgress=performance.now()}
      else if(performance.now()-lastProgress>MEDIA_WAIT_MS){setState("error");return}
      if(video.currentTime>=end-.065||video.ended){
        video.pause();pictureDone=true;finish();return;
      }
      frame=requestAnimationFrame(step);
    }
    function ready(){
      if(cancelled||started)return;
      started=true;window.clearTimeout(loadTimer);setLoading(false);
      if(voiced){stopSpeaking();setSilent(false);speak(0)}
      step();
    }
    function play(){
      if(cancelled)return;
      if(Math.abs(video.currentTime-start)>.02)video.currentTime=start;
      video.playbackRate=Math.max(.35,Math.min(1,cutSeconds/Math.max(1,estimate))*(slow?.7:1));
      video.play().then(ready,()=>{if(!cancelled){setLoading(false);setState("paused")}});
    }
    loadTimer=window.setTimeout(()=>{if(!cancelled&&!started)setState("error")},MEDIA_WAIT_MS);
    if(video.readyState>=1) play();
    else video.addEventListener("loadedmetadata",play,{once:true});
    return ()=>{
      cancelled=true;
      cancelAnimationFrame(frame);
      window.clearTimeout(watch);window.clearTimeout(loadTimer);
      video.removeEventListener("loadedmetadata",play);
      video.pause();
      stopVoice();
      if(voice){voice.onend=voice.onerror=null;window.speechSynthesis.cancel()}
    };
  },[cut,playing,voiced,slow,lines,replay]);

  const action=playing?tr("Jeda","Pause","暫停"):predicting?tr("Lihat jawaban","Show answer","看答案"):
    finished?tr("Tonton lagi","Watch again","再看一次"):tr("Lanjut","Resume","繼續");
  const label=tr("Suara Bibi","Bibi’s voice","比比的聲音");
  return createPortal(<dialog ref={dialog} className={"bibi-film film-"+subject} aria-labelledby="film-title"
    onCancel={e=>{e.preventDefault();e.stopPropagation();close()}} data-no-tap>
    <div className="film-head">
      <div><small>{tr("Belajar bareng Bibi","Learn with Bibi","跟比比一起學")}</small><h2 id="film-title">{unit.topik[0][bahasa]}</h2></div>
      <button type="button" aria-label={tr("Tutup video","Close video","關閉影片")} onClick={close}><Ikon nama="silang" tebal={3}/></button>
    </div>
    <div className="film-screen">
      <video ref={track} playsInline muted preload="auto" aria-label={unit.topik[0][bahasa]}
        onError={()=>setState("error")}/>
      {waiting||loading?<div className="film-error"><p role={waiting?"alert":"status"}>{waiting?tr("Videonya belum bisa dibuka.","The video couldn’t load.","影片無法載入。"):t.jalurMemuat}</p>
        <button type="button" onClick={()=>{setAttempt(n=>n+1);setLoading(true);jump(cut)}}>{tr("Coba lagi","Retry","重試")}</button>
        {waiting&&<button type="button" onClick={practice}>{tr("Latihan","Try the activity","試試練習")}</button>}
      </div>:null}
    </div>
    {!waiting&&<>
      <div className="film-captions">
        <div><strong>{cut+1}/{cutCount} · {chapters[cut]}</strong>
          {chinese&&<PinyinSwitch active={pinyin} toggle={toggle}/>}</div>
        <p aria-live="polite">{lines.map((line,i)=><span key={i}><Caption line={line} show={chinese&&pinyin}/>{" "}</span>)}</p>
        {silent&&<small>{tr("Suaranya belum ada. Baca teksnya dulu, ya.","Voice unavailable. Follow the captions.","語音無法使用，請看字幕。")}</small>}
      </div>
      {predicting&&<div className="film-predict">
        {options.map(text=><button type="button" key={text} data-wrong={wrong===text} onClick={()=>pick(text)}>
          {chinese?<Pinyin text={text} show={pinyin}/>:text}
        </button>)}
        {wrong&&<p role="status">{tr("Hampir! Coba lagi.","Take another look and try again.","再看一次，試試別的答案。")}</p>}
      </div>}
      {finished&&<button type="button" className="film-practice" onClick={practice}>{tr("Sekarang giliranmu","Try it yourself","換你試試")} <Ikon nama="maju"/></button>}
      <div className="film-steps">
        {chapters.map((title,i)=><button type="button" key={title} onClick={()=>jump(i)}
          aria-label={`${i+1}. ${title}`} title={title} aria-current={i===cut?"step":undefined} data-past={i<cut}/>)}
      </div>
      <div className="film-controls">
        <button type="button" aria-label={tr("Ulangi langkah","Replay step","重播這一步")} onClick={()=>jump(cut)}>↺</button>
        <button type="button" className="film-toggle" onClick={playPause}><span aria-hidden="true">{playing?"Ⅱ":"▶"}</span>{action}</button>
        <button type="button" aria-pressed={slow} aria-label={tr("Pelan","Slow playback","慢速播放")}
          onClick={()=>setSlow(!slow)}>{slow?"0.7×":"1×"}</button>
        <button type="button" aria-pressed={voiced} aria-label={label} title={label} disabled={!canSpeak}
          onClick={()=>{setSilent(false);setSound(!sound)}}><SpeakerIcon/></button>
      </div>
    </>}
  </dialog>,document.body);
}
