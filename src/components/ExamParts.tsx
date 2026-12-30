import { voiceGain } from "../lib/volume";
import { SoundButton } from "./SoundPanel";
import { useEffect, useRef, useState } from "react";
import type { Item } from "../data/englishPaper";
import { bisa, voiceIsOff } from "./Suara";

export function Sentence({item,value,change,done}:{item:Item;value:string;change:(v:string)=>void;done:boolean}) {
  const pieces=item.pieces!;
  return <>
    <p>Tap the phrases in order to build a reply.</p>
    <div className="sentence-built">{value || "…"}</div>
    <div className="test-row">{pieces.map(piece=><button className="subtle" key={piece}
      disabled={done || (" "+value+" ").includes(" "+piece+" ")} onClick={()=>change((value+" "+piece).trim())}>{piece}</button>)}
      {!done && <button disabled={!value} onClick={()=>change("")}>Clear</button>}</div>
  </>;
}

export function AudioPrompt({item,first,last,done,heard,onPlay,onHelp,relaxed,readingMode}: {
  item:Item;first:number;last:number;done:boolean;heard:boolean;onPlay:()=>void;onHelp:()=>void;
  /** topic sets: replay and transcript are always fine */
  relaxed?:boolean; readingMode?:boolean;
}) {
  const [show,setShow]=useState(!!readingMode);
  const [playing,setPlaying]=useState(false);
  const [error,setError]=useState(false);
  const run=useRef(0);
  useEffect(()=>()=>{run.current++;window.speechSynthesis?.cancel();},[]);
  function toggle() {
    const ss=window.speechSynthesis;
    const session=++run.current;
    ss.cancel();
    if(playing){setPlaying(false);return;}
    if(voiceIsOff()) return;
    onPlay();
    setPlaying(true);
    setError(false);
    const voices=ss.getVoices().filter(v=>/^en[-_]/i.test(v.lang));
    // Short utterances avoid browser cutoffs. Keep each speaker through a turn.
    const lines=item.audio!.split("\n").flatMap((line,speaker)=>
      line.split(/(?<=[.?!])\s+/).map(text=>({text,speaker})));
    function say(i:number) {
      if(session!==run.current) return;
      if(i>=lines.length){setPlaying(false);return;}
      const u=new SpeechSynthesisUtterance(lines[i].text);
      const v=voices[lines[i].speaker%2] ?? voices[0];
      if(v) u.voice=v;
      u.lang=v?.lang ?? "en-US";
      u.rate=.97;
      u.volume=voiceGain();
      u.onend=()=>say(i+1);
      u.onerror=e=>{
        if(session!==run.current) return;
        setPlaying(false);
        if(!["interrupted","canceled"].includes(e.error)) setError(true);
      };
      ss.speak(u);
    }
    say(0);
  }
  return <div className="test-audio">
    {last>first && <p>Listen for questions {first}–{last}. You can move between these questions while the audio plays.</p>}
    <div className="test-row">
      {bisa && <button onClick={toggle}>{playing?"■ Stop":heard?"↻ Replay":"▶ Listen"}</button>}
      <SoundButton/>
      {(!done || relaxed) && <button className="subtle" onClick={()=>{if(!show)onHelp();setShow(!show)}}>{show?"Hide transcript":"Transcript"}</button>}
    </div>
    {(!bisa || error) && <p>Audio unavailable. Use the transcript to continue.</p>}
    {!done && !relaxed && <small>Replay or transcript use marks this attempt as assisted.</small>}
    {((done && !relaxed) || show) && <p className="test-passage">{item.audio}</p>}
  </div>;
}
