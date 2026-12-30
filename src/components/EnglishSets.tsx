import { EnglishVisual } from "./ExamVisual";
import { useState } from "react";
import { match, type Exam, type Item } from "../data/englishPaper";
import { englishTopics } from "../data/englishSets";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { AudioPrompt, Sentence } from "./ExamParts";
import Speaking from "./Speaking";
import TopicSets, { type QuestionProps } from "./TopicSets";

const right=(item:Item,value:string)=>item.answers ? match(item,value) : undefined;

function Question({item,value,checked,change,check}:QuestionProps<Item>) {
  const tr=translate(useBahasa().bahasa);
  const [heard,setHeard]=useState(false);
  return <div className="set-question" lang="en">
    {item.passage && <div className="test-passage" tabIndex={0}>{item.passage}</div>}
    {item.audio && <AudioPrompt relaxed item={item} first={1} last={1} done={checked} heard={heard} onPlay={()=>setHeard(true)} onHelp={()=>{}}/>}
    <h2>{item.prompt}</h2>
    <EnglishVisual item={item} listening={!!item.audio}/>
    {item.options ? <div className="test-options">{item.options.map((option,i)=>
      <button key={option} type="button" disabled={checked} aria-pressed={value===option}
        className={checked && match(item,option) ? "keyed" : checked && value===option ? "missed" : ""}
        onClick={()=>check(option)}><b>{String.fromCharCode(65+i)}</b>{option}</button>)}</div>
      : item.pieces ? <Sentence item={item} value={value} change={change} done={checked}/>
      : item.seconds ? <Speaking oral line="" limit={item.seconds} onRecorded={()=>change("recorded")}/>
      : <input aria-label={tr("Jawabanmu","Your answer","你的答案")} placeholder={tr("Ketik jawaban","Type your answer","輸入答案")} maxLength={180} autoComplete="off" autoCapitalize="none" spellCheck={false}
          disabled={checked} value={value} onChange={e=>change(e.target.value)} onKeyDown={e=>{if(e.key==="Enter") check(value);}}/>}
    {checked && item.answers && !item.options && <p className="set-key">{tr("Jawaban","Answer","答案")}: <b>{item.answers[0]}</b></p>}
    {item.seconds && item.tip && <p className="set-key">{item.tip}</p>}
  </div>;
}

export default function EnglishSets({exam,learner,trial,subscribe}:{exam:Exam;learner:string;trial:boolean;subscribe?:()=>void}) {
  return <TopicSets exam={exam} learner={learner} trial={trial} subscribe={subscribe} topics={englishTopics[exam]} right={right} tap={q=>!!q.options} Question={Question} lang="en"/>;
}
