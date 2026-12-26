import { useEffect, useRef, useState, type ComponentType } from "react";
import type { Topic } from "../data/topicSets";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { setsKey } from "../lib/practice";
import { answerSound } from "./AnswerSound";
import Ikon from "./Ikon";
import Lebah from "./Lebah";
import "./TopicSets.css";

export type QuestionProps<T>={item:T; value:string; checked:boolean; change:(value:string)=>void; check:(value:string)=>void};
type Stars=Record<string,number>;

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

/** Small sets by topic: no timer, the answer straight after each question, and stars at the end. */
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
  const [stars,setStars]=useState<Stars>(()=>{
    try {return JSON.parse(localStorage.getItem(setsKey(learner))||"{}") ?? {};} catch {return {};}
  });
  const [open,setOpen]=useState<string|null>(null);
  const [n,setN]=useState<number|null>(null);
  const [at,setAt]=useState(0);
  const [value,setValue]=useState("");
  const [checked,setChecked]=useState(false);
  const [marks,setMarks]=useState<(boolean|undefined)[]>([]);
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
      const done=x.sets.filter((_,i)=>stars[idFor(x.id,i)]).length;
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
      return <li key={i}><button type="button" className={locked?"locked":""} onClick={()=>start(i)}>
        <b>{i+1}</b>
        <span><strong lang={set.title?lang:undefined}>{set.title ?? setName(i)}</strong><small>{t.jalurNSoal(set.items.length)}</small></span>
        {locked ? <Ikon nama="kunci" className="h-5 w-5"/> : <StarRow n={stars[idFor(topic.id,i)] ?? 0}/>}
      </button></li>;
    })}</ol>
  </div>;

  const items=topic.sets[n].items;
  const scored=marks.filter(m=>m!==undefined), hits=scored.filter(Boolean).length;
  const earned=!scored.length || hits/scored.length>=.9 ? 3 : hits/scored.length>=.6 ? 2 : 1;
  const leave=()=>setN(null);
  if(at>=items.length) return <div ref={top} className="topic-sets set-end">
    <Lebah ukuran={110} className="melayang"/>
    <h2>{earned===3 ? tr("Luar biasa!","Brilliant!","太棒了！") : earned===2 ? tr("Kerja bagus!","Well done!","做得好！") : tr("Terus berlatih, ya!","Keep going!","繼續加油！")}</h2>
    <StarRow n={earned}/>
    {scored.length>0 && <p role="status">{hits}/{scored.length} {tr("benar","correct","題答對")}</p>}
    {n+1<topic.sets.length && <button type="button" className="set-next" onClick={()=>start(n+1)}>{tr("Set berikutnya","Next set","下一組")} →</button>}
    <button type="button" className="set-soft" onClick={()=>start(n)}>{tr("Ulangi set ini","Do it again","再做一次")}</button>
    <button type="button" className="set-soft" onClick={()=>{leave();scroll();}}>{topic.title[bahasa]}</button>
  </div>;

  const item=items[at], open_=right(item,"")===undefined, last=at+1===items.length;
  const check=(v:string)=>{
    if(checked || !v.trim()) return;
    const ok=right(item,v);
    if(ok!==undefined) answerSound(ok);
    setValue(v);setChecked(true);setMarks([...marks,ok]);
  };
  const next=()=>{
    window.speechSynthesis?.cancel();
    const all=open_ && !checked ? [...marks,undefined] : marks;
    if(open_ && !checked) setMarks(all);
    if(last) {
      const counted=all.filter(m=>m!==undefined), good=counted.filter(Boolean).length;
      const got=!counted.length || good/counted.length>=.9 ? 3 : good/counted.length>=.6 ? 2 : 1;
      const id=idFor(topic.id,n), updated={...stars,[id]:Math.max(got,stars[id]??0)};
      setStars(updated);
      try {localStorage.setItem(setsKey(learner),JSON.stringify(updated));} catch { /* Stars stay on screen only. */ }
    }
    setAt(at+1);setValue("");setChecked(false);scroll();
  };
  return <div ref={top} className="topic-sets playing">
    <div className="set-head">
      {back(topic.title[bahasa],leave)}
      <span>{at+1}/{items.length}</span>
    </div>
    <div className="set-dots" aria-hidden="true">{items.map((_,i)=><i key={i} className={i<marks.length ? marks[i]===false?"miss":"hit" : i===at?"now":""}/>)}</div>
    <Question key={n+"-"+at} item={item} value={value} checked={checked} change={setValue} check={check}/>
    {(checked || open_ || !tap(item)) && <div className="set-foot">
      {checked && !open_ && <p role="status" className={marks[at]?"good":"soft"}>{marks[at] ? tr("Benar!","Correct!","答對了！") : tr("Belum tepat. Lihat jawabannya, ya.","Not quite. Have a look at the answer.","再看看正確答案。")}</p>}
      {checked || open_ ? <button type="button" className="set-next" onClick={next}>{last ? tr("Lihat bintangku","See my stars","看看星星") : tr("Lanjut","Next","下一題")} →</button>
        : !tap(item) && <button type="button" className="set-next" disabled={!value.trim()} onClick={()=>check(value)}>{tr("Periksa","Check","檢查")}</button>}
    </div>}
  </div>;
}
