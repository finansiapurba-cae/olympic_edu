import { useEffect, useRef, useState, type ComponentType } from "react";
import type { Topic } from "../data/topicSets";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { readResults, saveResult, summarize, type Mark } from "../lib/topicResults";
import { SpeakingCounts } from "./SpeakingReport";
import { answerSound } from "./AnswerSound";
import Ikon from "./Ikon";
import Lebah from "./Lebah";
import "./TopicSets.css";

export type QuestionProps<T>={item:T; value:string; checked:boolean; change:(value:string)=>void; check:(value:string)=>void};

export function ModeSwitch({small,change}:{small:boolean;change:(small:boolean)=>void}) {
  const tr=translate(useBahasa().bahasa);
  return <div className="mode-switch" role="group" aria-label={tr("Cara berlatih","How to practise","練習方式")}>
    <button type="button" aria-pressed={small} onClick={()=>change(true)}>{tr("Set per topik","Topic sets","主題小題組")}</button>
    <button type="button" aria-pressed={!small} onClick={()=>change(false)}>{tr("Tes lengkap","Full tests","完整試卷")}</button>
  </div>;
}

function StarRow({n}:{n:number}) {
  return <span className="set-stars" aria-label={n+"/3 ★"}>{[1,2,3].map(k=><i key={k} className={k<=n?"on":""} aria-hidden="true">★</i>)}</span>;
}

/** Only sets with an answer key award stars. Spoken responses count as practice. */
export default function TopicSets<T>({exam,learner,topics,trial,subscribe,right,tap,Question,lang}: {
  exam:string; learner:string; topics:Topic<T>[]; trial:boolean; subscribe?:()=>void;
  /** undefined for spoken tasks, which have no key */
  right:(item:T,value:string)=>boolean|undefined;
  /** questions answered with one tap need no Check button */
  tap:(item:T)=>boolean;
  Question:ComponentType<QuestionProps<T>>;
  lang:string;
}) {
  const {bahasa,t}=useBahasa();
  const tr=translate(bahasa);
  const [results,setResults]=useState(()=>readResults(learner));
  const [open,setOpen]=useState<string|null>(null);
  const [n,setN]=useState<number|null>(null);
  const [at,setAt]=useState(0);
  const [value,setValue]=useState("");
  const [checked,setChecked]=useState(false);
  const [marks,setMarks]=useState<Mark[]>([]);
  const top=useRef<HTMLDivElement>(null);
  useEffect(()=>()=>window.speechSynthesis?.cancel(),[]);
  // A long list can hide the right answer below the screen.
  useEffect(()=>{
    if(!checked) return;
    const calm=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    top.current?.querySelector(".keyed,.set-key")?.scrollIntoView({block:"center",behavior:calm?"auto":"smooth"});
  },[checked]);
  const topic=topics.find(x=>x.id===open);
  const idFor=(topicId:string,i:number)=>exam+":"+topicId+":"+(i+1);
  const setName=(i:number)=>tr("Set ","Set ","第 ")+(i+1)+(bahasa==="zh"?" 組":"");
  const scroll=()=>requestAnimationFrame(()=>top.current?.scrollIntoView({block:"start"}));
  const start=(i:number)=>{
    if(trial && i>0) return subscribe?.();
    setN(i);setAt(0);setValue("");setChecked(false);setMarks([]);scroll();
  };

  if(!topic) return <div ref={top} className="topic-sets">
    <ul className="topic-grid">{topics.map(x=>{
      const done=x.sets.filter((_,i)=>{
        const result=results[idFor(x.id,i)];
        return typeof result==="object" ? result.completed : !!result;
      }).length;
      return <li key={x.id}><button type="button" onClick={()=>{setOpen(x.id);scroll();}}>
        <span className="topic-icon" aria-hidden="true">{x.icon}</span>
        <strong>{x.title[bahasa]}</strong>
        <small>{done}/{x.sets.length} {tr("set","sets","組")}</small>
        <span className="topic-bar" aria-hidden="true"><i style={{width:done/x.sets.length*100+"%"}}/></span>
      </button></li>;
    })}</ul>
  </div>;

  const back=(label:string,go:()=>void)=><button type="button" className="set-back" onClick={()=>{window.speechSynthesis?.cancel();go();scroll();}}>
    <Ikon nama="kembali" tebal={2.6}/>{label}</button>;
  if(n===null) return <div ref={top} className="topic-sets">
    {back(tr("Semua topik","All topics","所有主題"),()=>setOpen(null))}
    <h2><span aria-hidden="true">{topic.icon}</span> {topic.title[bahasa]}</h2>
    <ol className="set-list">{topic.sets.map((set,i)=>{
      const locked=trial && i>0;
      const spoken=set.items.every(q=>right(q,"")===undefined);
      const result=results[idFor(topic.id,i)];
      return <li key={i}><button type="button" className={locked?"locked":""} onClick={()=>start(i)}>
        <b>{i+1}</b>
        <span>
          <strong lang={set.title?lang:undefined}>{set.title ?? setName(i)}</strong>
          <small>{t.jalurNSoal(set.items.length)}{spoken && " · "+tr("Tanpa nilai","Ungraded","不計分")}</small>
          {spoken && typeof result==="object" && <small className="block">
            {tr("Terakhir","Last time","上次")} · {result.recorded+result.self} {tr("dilatih","practised","已練習")} · {result.skipped} {tr("dilewati","skipped","已跳過")}
          </small>}
        </span>
        {locked ? <Ikon nama="kunci" className="h-5 w-5"/> : spoken
          ? typeof result==="object" && result.completed && <i aria-label={tr("Selesai","Completed","已完成")}>✓</i>
          : <StarRow n={typeof result==="number" ? result : 0}/>}
      </button></li>;
    })}</ol>
  </div>;

  const items=topic.sets[n].items;
  const summary=summarize(marks);
  const {scored,hits,stars:earned}=summary;
  const leave=()=>setN(null);
  if(at>=items.length) return <div ref={top} className="topic-sets set-end">
    <Lebah ukuran={110} className="melayang"/>
    {scored ? <>
      <h2>{earned===3 ? tr("Luar biasa!","Brilliant!","太棒了！") : earned===2 ? tr("Kerja bagus!","Well done!","做得好！") : tr("Terus berlatih, ya!","Keep going!","繼續加油！")}</h2>
      <StarRow n={earned}/>
      <p role="status">{hits}/{scored} {tr("benar","correct","題答對")}</p>
    </> : <div role="status">
      <h2>{summary.skipped===items.length ? tr("Semua soal dilewati","All prompts skipped","已跳過所有題目") : tr("Latihan berbicara","Speaking practice","口說練習")}</h2>
      <SpeakingCounts practice={summary}/>
      <p className="mt-2 text-sm">{tr("Latihan berbicara tidak dinilai dan tidak mendapat bintang.","Speaking practice is ungraded and earns no stars.","口說練習不計分，也不獲得星星。")}</p>
    </div>}
    {n+1<topic.sets.length && <button type="button" className="set-next" onClick={()=>start(n+1)}>{tr("Set berikutnya","Next set","下一組")} →</button>}
    <button type="button" className="set-soft" onClick={()=>start(n)}>{tr("Ulangi set ini","Do it again","再做一次")}</button>
    <button type="button" className="set-soft" onClick={()=>{leave();scroll();}}>{topic.title[bahasa]}</button>
  </div>;

  const item=items[at], spoken=right(item,"")===undefined, last=at+1===items.length;
  const check=(v:string)=>{
    if(checked || !v.trim()) return;
    const ok=right(item,v);
    if(ok===undefined) return;
    answerSound(ok);
    setValue(v);setChecked(true);setMarks([...marks,ok]);
  };
  const next=(practice?:"recorded"|"self"|"skipped")=>{
    if(spoken ? !practice : !checked) return;
    window.speechSynthesis?.cancel();
    const all=practice ? [...marks,practice] : marks;
    if(practice) setMarks(all);
    if(last) setResults(saveResult(learner,idFor(topic.id,n),all,results));
    setAt(at+1);setValue("");setChecked(false);scroll();
  };
  const dot=(mark:Mark)=>typeof mark==="boolean" ? mark?"hit":"miss" : mark==="skipped" ? "skipped" : "practised";
  return <div ref={top} className="topic-sets playing">
    <div className="set-head">
      {back(topic.title[bahasa],leave)}
      <span>{at+1}/{items.length}</span>
    </div>
    <div className="set-dots" aria-hidden="true">{items.map((_,i)=><i key={i} className={i<marks.length ? dot(marks[i]) : i===at?"now":""}/>)}</div>
    <Question key={n+"-"+at} item={item} value={value} checked={checked} change={setValue} check={check}/>
    {spoken ? <div className="set-foot">
      {value==="recorded" ? <>
        <p role="status">{tr("Sudah direkam untuk latihan.","Recorded for practice.","已錄音練習。")}</p>
        <button type="button" className="set-next" onClick={()=>next("recorded")}>
          {last ? tr("Lihat ringkasan","See summary","查看摘要") : tr("Lanjut","Next","下一題")} →
        </button>
      </> : <div className="set-speech-actions">
        <button type="button" className="set-soft" onClick={()=>next("skipped")}>{tr("Lewati","Skip","跳過")}</button>
        <button type="button" className="set-next" onClick={()=>next("self")}>{tr("Saya sudah mengucapkannya","I spoke aloud","我已說出答案")} →</button>
      </div>}
    </div> : (checked || !tap(item)) && <div className="set-foot">
      {checked && <p role="status" className={marks[at]?"good":"soft"}>{marks[at] ? tr("Benar!","Correct!","答對了！") : tr("Belum tepat. Lihat jawabannya, ya.","Not quite. Have a look at the answer.","再看看正確答案。")}</p>}
      {checked ? <button type="button" className="set-next" onClick={()=>next()}>{last ? tr("Lihat bintangku","See my stars","看看星星") : tr("Lanjut","Next","下一題")} →</button>
        : !tap(item) && <button type="button" className="set-next" disabled={!value.trim()} onClick={()=>check(value)}>{tr("Periksa","Check","檢查")}</button>}
    </div>}
  </div>;
}
