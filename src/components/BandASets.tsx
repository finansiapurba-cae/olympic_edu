import { MandarinVisual } from "./ExamVisual";
import { Pictograms } from "./Picture";
import { useState } from "react";
import examReadings from "../data/bandAPinyin.json";
import readings from "../data/pinyin.json";
import { bandATopics } from "../data/bandASets";
import type { Item } from "../data/tocfl";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { Pinyin, PinyinSwitch } from "./Pinyin";
import TombolSuara from "./Suara";
import TopicSets, { type QuestionProps } from "./TopicSets";

const dictionary:Record<string,string>={...readings,...examReadings};
const right=(item:Item,value:string)=>value===String(item.answer);
let pinyinOn=false; // stays on for the following questions

function Question({item,value,checked,check}:QuestionProps<Item>) {
  const tr=translate(useBahasa().bahasa);
  const [hints,setHints]=useState(pinyinOn);
  const [show,setShow]=useState(false);
  const prompt=item.text || item.audio || "";
  const reveal=checked || show;
  return <div className="set-question mandarin-set">
    <div className="set-tools">
      {item.audio && <TombolSuara chinese teks={item.audio} autoPlay fallback={tr("Suaranya belum ada. Baca teksnya dulu, ya.","No audio available. Open the text.","無法播放，請打開文字。")}/>}
      {item.audio && !checked && <button type="button" className="set-soft" aria-pressed={show} onClick={()=>setShow(!show)}>{tr("Teks","Text","文字")}</button>}
      <PinyinSwitch active={hints} toggle={()=>{pinyinOn=!hints;setHints(!hints);}}/>
    </div>
    {item.image && <div className="set-picture"><Pictograms text={item.image}/></div>}
    {(item.text || (item.audio && reveal)) && <p className="set-prompt" lang="zh-Hant"><Pinyin text={prompt} reading={dictionary[prompt]} show={hints}/></p>}
    <MandarinVisual item={item}/>
    <div className="test-options" lang="zh-Hant">{item.choices.map((choice,i)=>
      <button key={i} type="button" disabled={checked} aria-pressed={value===String(i)}
        className={(/\p{Script=Han}/u.test(choice)?"":"picture-choice ")+(checked && i===item.answer ? "keyed" : checked && value===String(i) ? "missed" : "")}
        onClick={()=>check(String(i))}><b>{item.spokenOptions ? i+1 : "ABCDEF"[i]}</b>
        {(!item.spokenOptions || reveal || hints) && (/\p{Extended_Pictographic}/u.test(choice) ? <span><Pictograms text={choice}/></span> : <Pinyin text={choice} reading={dictionary[choice]} show={hints}/>)}</button>)}</div>
    {checked && <p className="set-key" lang="zh-Hant"><Pinyin text={item.clue} reading={dictionary[item.clue]} show={hints}/></p>}
  </div>;
}

export default function BandASets({storageKey,trial,onLangganan}:{storageKey:string;trial?:boolean;onLangganan?:()=>void}) {
  return <TopicSets exam="tocfl" learner={storageKey} trial={!!trial} subscribe={onLangganan} topics={bandATopics} right={right} tap={()=>true} Question={Question} lang="zh-Hant"/>;
}
