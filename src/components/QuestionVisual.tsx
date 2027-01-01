import { Fragment, useState, type ReactNode } from "react";
import { useBahasa } from "../i18n";
import { translate, labels } from "../lib/bibi";
import { isSains } from "../lib/mapel";
import { contextPictures, scienceScenes, vocabScenes } from "../data/pictureClues";
import type { Soal, SpesVisual } from "../types";
import Circuit, { circuitModel } from "./Circuit";
import TimoFigure from "./TimoFigure";
import MathSupport from "./MathSupport";
import Visualisasi from "./Visualisasi";
import { Picture, Pictograms, symbol } from "./Picture";
import "./QuestionVisual.css";

type Props = {soal:Soal; revealed:boolean; lookup?:boolean};
const tokens = new RegExp(symbol.source+"|[0-9]+[s%]?|.", "gu");

function Board({children,kind="words",small=false}:{children:ReactNode;kind?:string;small?:boolean}) {
  return <div data-clue={kind} className={"picture-board"+(small?" compact":"")}>{children}</div>;
}

export function Scene({code, science=false}:{code:string;science?:boolean}) {
  const steps = code.split(">");
  const tr = translate(useBahasa().bahasa);
  return <Board kind={science?"observe":"scene"} small={(code.match(tokens)?.length??0)>4}>
    {steps.map((stage,i)=><Fragment key={i}>
      {i>0 && <span className="scene-arrow"><span aria-hidden="true">→</span><span className="sr-only">{tr("lalu","then","然後")}</span></span>}
      <span className="scene-stage">{stage.match(tokens)?.map((text,j)=><Picture text={text} key={j}/>)}</span>
    </Fragment>)}
  </Board>;
}

const scenes: Record<string,string> = {};
// Clues describe the situation in the prompt, never the A–D answer position.
function strip(grade:number,first:number,row:string) {
  row.split(" ").forEach((scene,i)=>{scenes["E"+grade+"-"+String(first+i).padStart(3,"0")]=scene;});
}
strip(1,1,"🧒💥👦 🌙🛏️ 👦🤝👧 ☀️🕒👋 🧑‍🏫💬🙂 🧑‍🏫💬🏷️ 👦🙏💬 🌅👋🧑‍🏫 🏫👋🏡 🎁>👧 🌆👋👵");
strip(1,60,"🍇🍉🍌? 🍎🍍🍊?");
strip(3,35,"🌙🛏️ 🛁🧼 🥘🔥 📺🛋️ 🚘🏠");
strip(3,47,"🏠🔥🚒 🏫📚 🥘🍽️ 🛫☁️ 🚔🚨");
strip(3,59,"🧼🚿 🪥🦷 ⏰🕔🌄 🕘🌙🛏️");
strip(3,71,"👧💗 🐕🐕 🧑‍🏫🚪 📗📘📕");
strip(3,75,"👦🐈🐈 👨🔑🏡 👦🎒 👧🐈🐈 👧🔑🏠 👧🚲");
strip(4,19,"⛄🧤 😎☀️ 🌩️🔊 🪁🍃 ☂️💧");
strip(4,31,"🪙💰 🤒🚑 🦁🦒 🧳✈️ 📚📖");
strip(5,49,"💬🎨🔵 😢📕❓ 💬🏷️ 👧🤝👦 🧑‍🏫📍 🕡🎒 🏘️📍 👨💬 🚌🏫");
strip(5,65,"🛤️🚉 ☁️🧳 🚏👥 🛞🚴 ⛵🌊");
strip(5,78,"👦🤝 👦👦 👧👗 👧🤝🧒 🐕💗 👧👋");
strip(6,35,"🤢🍽️ 🤒🩺 🌡️🛏️ 😷☕ 🦷😣");

const week = "Monday Tuesday Wednesday Thursday Friday Saturday Sunday".split(" ");
const year = "January February March April May June July August September October November December".split(" ");
const order = "first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth".split(" ");
function Calendar({prompt,topic}:{prompt:string;topic:string}) {
  const line=topic==="Ordinal numbers";
  const terms=line ? order.slice(0,10) : topic==="Days of the week" ? week : year;
  const from=terms.findIndex(word=>prompt.includes(word));
  const n=order.findIndex(w=>prompt.includes("the "+w+" "));
  const step=prompt.includes("two days") ? 2 : 1;
  const end=line ? Number(prompt.match(/\d+/)?.[0])-1 : n>=0 ? n : (from+step)%terms.length;
  return <Board kind="calendar"><div className="picture-calendar" style={{gridTemplateColumns:"repeat("+(line?5:terms.length===7?7:6)+",1fr)"}}>
    {terms.map((term,i)=><span key={i} className={i===end?"target":i===from?"anchor":""}>
      {i===end?"?":line?i+1:term.slice(0,terms===week?2:3)}</span>)}</div>
    {n<0&&!line&&<b className="scene-chip">+{step} →</b>}
  </Board>;
}

const units = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const tens = "x x twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
function NumberWords({prompt}:{prompt:string}) {
  const parts=prompt.split("=")[0].split("+").map(s=>{
    const number=s.match(/\d+/);
    if(number) return Number(number[0]);
    const words=s.toLowerCase().split(/[^a-z]+/);
    return Math.max(0,tens.findIndex(w=>words.includes(w)))*10 + Math.max(0,units.findIndex(w=>words.includes(w)));
  });
  return <Board kind="tens">{parts.map((n,i)=><Fragment key={i}>
    {i>0 && <span className="scene-arrow">+</span>}
    <div className="place-tiles">{Array.from({length:Math.floor(n/10)},(_,j)=>
      <span key={j} className="ten">10</span>)}
      {n%10!==0 && <span className="ones">{Array.from({length:n%10},(_,j)=><i key={j}>•</i>)}</span>}
    </div>
  </Fragment>)}</Board>;
}

const cues:Record<string,string>={open:"🚪",up:"⬆️",heavy:"🏋️",hot:"🔥",full:"🥛",clean:"✨",happy:"😄",long:"📏",tall:"🦒",tired:"😴",easy:"🪶",rich:"💰",near:"🤝",begin:"🏁",small:"🐜",pretty:"🌸",beautiful:"🌺",good:"👍",bad:"👎",expensive:"💎"};
function EnglishVisual({q, visual, revealed}:{q:Soal;visual?:SpesVisual;revealed:boolean}) {
  const t=q.teks.en, prompt=t.pertanyaan, topic=q.topik.en;
  const tr=translate(useBahasa().bahasa);
  if (/^(Listen|Which picture)/.test(prompt)) {
    return <Board kind="compare" small>{labels.map(h=><div key={h} className={"scene-item"+(revealed&&h===q.kunci?" found":"")}>
      <Picture text={t.pilihan[h]}/><b>{h}</b></div>)}</Board>;
  }
  if(scenes[q.id]) return <Scene code={scenes[q.id]}/>;
  if(visual?.j==="gambar") {
    const items:string[]=visual.e;
    if(q.extension) return <Board kind="spelling"><div className="scene-letters" lang="en">{items.map((v,i)=><b key={i}>{v}</b>)}</div>
      <span aria-hidden="true" className="scene-arrow">←</span></Board>;
    return <Board kind="picture" small={items.length>=5}><div className={items.length>5?"picture-count":"picture-row"}>
      {items.map((v,i)=><div className="scene-item" key={i}><Picture text={v}/>{visual.label&&<b>{visual.label[i]}</b>}</div>)}
    </div></Board>;
  }
  if(q.extension) return <Scene code={vocabScenes[topic][concept(q)]}/>;
  if(/^Numbers/.test(topic)) return <NumberWords prompt={prompt}/>;
  if(["Days of the week","Months of the year","Ordinal numbers"].includes(topic)) return <Calendar topic={topic} prompt={prompt}/>;
  if(prompt.includes("spelling")) return <Scene code={prompt.match(symbol)![0]}/>;
  if(/past|^Future/i.test(topic)) {
    const future=topic.startsWith("Future");
    const time=prompt.match(/yesterday|two days ago|last (?:night|week)|tomorrow|tonight|next (?:sunday|year|week)|on sunday/i)?.[0];
    const timeline=[tr("Dulu","Past","過去"),tr("Sekarang","Now","現在"),tr("Nanti","Future","未來")];
    const focus=future?2:0;
    return <Board kind="timeline"><div className="scene-timeline">
      {timeline.map((label,i)=><span key={label} className={focus===i?"active":""}>{label}
        {focus===i&&time&&<strong lang="en">{time}</strong>}</span>)}
    </div></Board>;
  }
  const word=prompt.match(/"([^"]+)"/)?.[1]??"";
  const compare=topic==="Comparatives"||topic==="Superlatives";
  return <Board kind="contrast" small>
    {cues[word]&&<Picture text={cues[word]}/>}<span className="scene-chip" lang="en">{word}</span>
    {compare ? <span className="scene-bars">{[1,2,3].slice(0,topic==="Comparatives"?2:3).map(n=><i key={n} style={{height:12*n}}/>)}</span>
    : <span className="scene-arrow">{prompt.includes("same")?"≈":"↔"}</span>}<span className="scene-chip gap">?</span>
  </Board>;
}

// A reference for the five pitch patterns. It is deliberately independent of
// the recording, even its length, while the learner is still choosing.
function ToneGuide() {
  const tr=translate(useBahasa().bahasa);
  const tones=[
    ["M6 8H38",tr("Datar","Level","一聲")],
    ["M6 24L38 6",tr("Naik","Rising","二聲")],
    ["M6 16Q18 38 38 9",tr("Turun naik","Dipping","三聲")],
    ["M6 6L38 27",tr("Turun","Falling","四聲")],
    ["M20 17h3",tr("Netral","Neutral","輕聲")],
  ];
  return <Board kind="tones">
    <span className="mandarin-caption">{tr("Dengarkan perubahan nada.","Listen for changes in pitch.","聽聽聲調怎麼變。")}</span>
    <div className="mandarin-tones">
      {tones.map(([path,name],i)=><div key={i}>
        <svg viewBox="0 0 44 34" aria-hidden="true">
          <path d="M4 8H40M4 17H40M4 26H40" stroke="#c4dcea" strokeDasharray="3 2"/>
          <path d={path} stroke={i%2?"#1d618c":"#09745a"} strokeWidth={i===4?6:4} strokeLinecap="round" fill="none"/>
        </svg>
        {name}
      </div>)}
    </div>
  </Board>;
}

function MandarinAid({soal:q,revealed}:Props) {
  const {bahasa}=useBahasa();
  const tr=translate(bahasa);
  const prompt=q.teks[bahasa].pertanyaan;
  const line=prompt.split("\n").pop()!;
  // The image itself is the prompt, including repeated icons for counting.
  if(q.pola==="gambar") return <Board kind="picture" small={(line.match(symbol)?.length??0)>3}>
    <span className="scene-stage"><Pictograms text={line}/></span>
  </Board>;
  if(q.pola==="susun" && q.susunan) {
    // The first tile is already in place on the exercise and is the same in
    // all four multiple-choice versions. No other tile order is visible yet.
    const tiles=q.susunan;
    return <Board kind="sentence">
      <span className="mandarin-caption">{revealed?tr("Baca kalimatnya.","Read the sentence.","讀一讀這個句子。"):
        tr("Mulai dengan kata pertama.","Start with the first word.","從第一個詞開始。")}</span>
      <span className="mandarin-tiles" lang="zh-Hant">
        {Array.from({length:tiles.length},(_,i)=>
          <span key={i} className={revealed||!i?"scene-chip":"scene-chip gap"}>{revealed||!i?tiles[i]:"?"}</span>)}
      </span>
    </Board>;
  }
  if(!revealed && q.pola==="dengar") return <ToneGuide/>;
  if(!revealed && q.pola==="baca") return <Board kind="characters">
    <span className="mandarin-caption">{tr("Perhatikan bentuk setiap aksara.","Look at the shape of each character.","看清楚每個字的字形。")}</span>
    <span className="mandarin-tiles" lang="zh-Hant">
      {[...line].map((char,i)=><span className="mandarin-square" key={i}>{char}</span>)}
    </span>
  </Board>;
  if(!revealed && (q.pola==="dialog" || (bahasa==="zh" && q.suaraAkhir))) {
    const turns=line.replace(/」「/g,"」\n「").split("\n");
    const bubble=(text:string,i:number)=>{
      const [start,end]=text.split("＿");
      return <span key={i} className="mandarin-speech">{start}
        {end!==undefined&&<span className="scene-chip gap">?</span>}{end}</span>;
    };
    if(turns.length>1)return <Board kind="cloze">
      <div className="mandarin-turns" lang="zh-Hant">{turns.map(bubble)}</div>
    </Board>;
    const details=contextPictures(line);
    return <Board kind="cloze">
      <div className="mandarin-tiles" lang="zh-Hant">
        {details.length?details.map(({word,icon})=><span className="scene-item" key={word}>
          <Picture text={icon}/><b>{word}</b></span>):<Picture text="💬"/>}
        {bubble(line,0)}
      </div>
    </Board>;
  }
  // For a meaning or pronunciation prompt the image is a vocabulary cue.
  // For listening, translation and cloze tasks, show it only during review.
  return <Scene code={vocabScenes[q.topik.en][concept(q)]}/>;
}

// The published banks keep a three-digit word number after an optional type code.
function concept(q:Soal) { return (Number(q.id.match(/\d+$/)![0])-1)%5; }
function Aid({soal:q,revealed,lookup}:Props) {
  const {bahasa}=useBahasa();
  if (q.paket?.startsWith("timo-")) return <TimoFigure q={q} revealed={revealed}/>;
  const visual=q.teks[bahasa].visual??q.visual??(q.mapel==="eng"?q.teks.en.visual:undefined);
  if(visual && !(q.mapel==="eng"&&visual.j==="gambar")) return <Visualisasi spes={visual} tampil={revealed} lookup={lookup}/>;
  if(q.mapel==="eng") return <EnglishVisual q={q} visual={visual} revealed={revealed}/>;
  if(q.mapel==="zh") return <MandarinAid soal={q} revealed={revealed}/>;
  if(isSains(q.mapel)) {
    if(q.topik.en==="Electric circuits" || q.topik.en==="Currents and electromagnets")
      return <Circuit model={circuitModel(q.topik.en==="Currents and electromagnets",concept(q))}/>;
    return <Scene science code={scienceScenes[q.topik.en][concept(q)]}/>;
  }
  return <MathSupport soal={q} revealed={revealed}/>;
}

function ReadingHelp({word,label}:{word:string;label:string}) {
  const [open,setOpen]=useState(false);
  return <div className="flex items-center gap-3">
    <button type="button" className="py-2 text-sm font-bold text-sky-800 underline" aria-expanded={open}
      onClick={()=>setOpen(!open)}>{label}</button>
    {open && <b lang="en">{word}</b>}
  </div>;
}

export default function QuestionVisual(props: Props) {
  const tr=translate(useBahasa().bahasa);
  const {soal:q,revealed}=props;
  return <div data-question-visual={q.id} key={q.id}><Aid {...props}/>
    {q.mapel==="eng" && !revealed && !q.suaraAkhir && q.suara && q.teks.en.pertanyaan.startsWith("Listen") &&
      <ReadingHelp word={q.suara} label={tr("Bantuan membaca", "Reading help", "閱讀輔助")}/>}
  </div>;
}
