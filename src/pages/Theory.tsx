import { useEffect, useRef, useState, type ReactNode } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { mathTip } from "../lib/bibiTips";
import { acak } from "../lib/util";
import type { Unit } from "../lib/jalur";
import { isSains } from "../lib/mapel";
import type { Mapel } from "../types";
import ScienceTheory from "../components/ScienceTheory";
import { mathModels } from "../data/theoryMath";
import { englishLabs, chineseIdeas } from "../data/theoryLanguage";
import { vocabulary } from "../data/bank/kosakata";
import TheoryDiagram from "../components/TheoryDiagram";
import { answerSound } from "../components/AnswerSound";
import { Pinyin, PinyinSwitch } from "../components/Pinyin";
import WordSentence from "../components/WordSentence";
import { bisa, SpeakerIcon, ucapkan } from "../components/Suara";
import Lebah from "../components/Lebah";
import Ikon from "../components/Ikon";
import "./Theory.css";

interface TheoryProps {
  units: Unit[];
  subject: Mapel;
  stars: Record<string,true>;
  topicLink?: string;
  limit?: number;
  subscribe?: () => void;
  earn: (id:string) => void;
  onMap: (id:string) => void;
}

function Star({filled=true}:{filled?:boolean}){
  return <svg aria-hidden="true" viewBox="0 0 48 48" className="lab-star">
    <path d="M21 6Q24 0 27 6L32 15 43 17Q48 18 44 23L36 31 38 42Q38 46 33 44L24 39 14 44Q9 46 10 41L12 31 4 23Q0 18 6 17L16 15Z" strokeWidth="2.5" strokeLinejoin="round"
      stroke={filled?"#cf740c":"#abc0d8"} fill={filled?"#ffc52f":"#e8f0fc"}/>
    {filled&&<path d="M19 19 24 9M10 21 14 20" strokeWidth="3" strokeLinecap="round" stroke="#fff5bf"/>}
  </svg>
}

export default function Theory({units,subject,stars,topicLink,limit=units.length,subscribe,earn,onMap}:TheoryProps) {
  const {t,bahasa}=useBahasa();
  const tr=translate(bahasa);
  const [index,setIndex]=useState(()=>{
    const linked=units.findIndex(u=>u.id===topicLink);
    if(linked>=0 && linked<limit) return linked;
    return Math.max(0,units.findIndex((u,i)=>i<limit&&!stars[u.id]));
  });
  const [open,setOpen]=useState(false);
  const [pinyin,setPinyin]=useState(true);
  const current=units[index];
  const count=units.filter(u=>stars[u.id]).length;
  const list=useRef<HTMLDivElement>(null);
  const root=useRef<HTMLDivElement>(null);
  const title=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{
    const item=list.current?.querySelector<HTMLButtonElement>('[aria-current="step"]');
    if(item && list.current) list.current.scrollTop=item.offsetTop-(list.current.clientHeight-item.offsetHeight)/2;
  },[index,open]);
  function select(i:number){
    if(i>=limit){subscribe?.();return}
    setOpen(false);
    setIndex(i);
    requestAnimationFrame(()=>{
      title.current?.focus({preventScroll:true});
      if((root.current?.getBoundingClientRect().top??0)<0) root.current?.scrollIntoView({block:"start"});
    });
  }
  const heading={
    mtk:tr("Lab Madu","Honey Lab","蜂蜜實驗室"),
    eng:tr("Studio Awan","Sky Studio","雲朵教室"),
    zh:tr("Taman Lampion","Lantern Garden","燈籠花園"),
    bio:tr("Rumah Kaca","Greenhouse","溫室"),
    kim:tr("Dapur Ramuan","Potion Kitchen","魔法廚房"),
    fis:tr("Bengkel Roket","Rocket Workshop","火箭工坊"),
  }[subject];
  const topics=tr("Daftar topik","All topics","全部主題");
  const score=<span className="lab-score" aria-label={tr(`${count} bintang`,`${count} stars`,`${count} 顆星`)}><Star/>{count}/{units.length}</span>;
  const next=index+1;
  return <div className="theory" ref={root}>
    <aside className="lab-shelf" data-open={open}>
      <div className="lab-top">
        <h2>{topics}</h2>
        <button type="button" aria-controls="lab-topics" aria-expanded={open} onClick={()=>setOpen(!open)}>
          <Ikon nama="buku"/>{topics}<Ikon nama="turun"/>
        </button>
        {score}
      </div>
      <div className="lab-progress"><div style={{width:(100*count/units.length)+"%"}}/></div>
      <div id="lab-topics" className="lab-list" ref={list}>
        {units.map((unit,i)=><button key={unit.id} type="button" aria-current={index===i?"step":undefined} onClick={()=>select(i)}>
          <b>{i+1}</b><span>{unit.topik[0][bahasa]}</span>
          {i>=limit?<><Ikon nama="kunci"/><span className="sr-only">{t.jalurBerlangganan}</span></>:<Star filled={!!stars[unit.id]}/>}
        </button>)}
      </div>
    </aside>
    <section className="lab-book">
      <div className="lab-heading">
        <button type="button" disabled={!index} aria-label={t.sebelumTopik} onClick={()=>select(index-1)}><Ikon nama="kembali" tebal={3}/></button>
        <div>
          <small>{heading} · {index+1}/{units.length}</small>
          <h1 tabIndex={-1} ref={title}>{current.topik[0][bahasa]}{stars[current.id]&&<Star/>}</h1>
        </div>
        <button type="button" disabled={next===units.length} aria-label={next>=limit?t.jalurBerlangganan:t.sesudahTopik} onClick={()=>select(next)}>
          {next>=limit && next<units.length?<Ikon nama="kunci"/>:<Ikon nama="kembali" className="h-5 w-5 rotate-180" tebal={3}/>}
        </button>
      </div>
      {isSains(subject) ? <ScienceTheory key={current.id} unit={current} subject={subject} star={<Star/>} replay={!!stars[current.id]}
        earn={()=>earn(current.id)} onMap={()=>onMap(current.id)} advance={next<limit?()=>select(next):undefined}/> :
      <Activity key={current.id} unit={current} collected={!!stars[current.id]} subject={subject} pinyin={pinyin} toggle={()=>setPinyin(!pinyin)}
        earn={()=>earn(current.id)} onMap={()=>onMap(current.id)} advance={next<limit?()=>select(next):undefined}/>}
    </section>
  </div>;
}

function Listen({text,zh}:{text:string;zh:boolean}){
  const {bahasa,t}=useBahasa();
  const tr=translate(bahasa);
  const stop=useRef<()=>void>();
  const [fail,setFail]=useState(false);
  useEffect(()=>()=>stop.current?.(),[text]);
  function play(slow:boolean){
    setFail(false);
    try { stop.current=ucapkan(text,slow,zh,()=>setFail(true)); }
    catch { setFail(true) }
  }
  return <div className="lab-listen" data-no-tap>
    {bisa&&<>
      <button type="button" onClick={()=>play(false)} aria-label={tr("Dengar","Listen","聆聽")}><SpeakerIcon /></button>
      <button type="button" onClick={()=>play(true)} aria-label={tr("Dengar pelan","Listen slowly","慢速播放")}>🐢</button>
    </>}
    {(!bisa||fail)&&<small role="status">{t.tanpaSuara}</small>}
  </div>;
}

function Activity({unit,collected,subject,pinyin,toggle,earn,onMap,advance}:{
  unit:Unit;collected:boolean;subject:Mapel;pinyin:boolean;toggle:()=>void;earn:()=>void;onMap:()=>void;advance?:(()=>void);
}) {
  const {bahasa,t}=useBahasa();
  const tr=translate(bahasa);
  const topic=unit.topik[0].en;
  const math=subject==="mtk",zh=subject==="zh";
  const model=math?mathModels[topic]:undefined;
  const lesson=subject==="eng"?englishLabs[topic]:undefined;
  const words=zh?vocabulary[unit.soal[0].kelas].find(([,name])=>name===topic)![3]:[];
  const idea=(model?.idea??lesson?.idea??chineseIdeas[topic])[bahasa];
  const [sample,setSample]=useState(math?1:0);
  const [challenge,setChallenge]=useState<number[]>();
  const [won,setWon]=useState(false);
  const [wrong,setWrong]=useState<number>();
  const [built,setBuilt]=useState<number[]>([]);
  const [hint,setHint]=useState(false);
  const [replay,setReplay]=useState(collected);
  const stage=useRef<HTMLDivElement>(null);
  const exercise=!!challenge && !won;
  const [cue,...tokens]=lesson?.lines[sample].split(" ")??[];
  const word=words[sample];
  const sentence=word?word[4].replace("＿",word[0]):tokens.join(" ");
  const [expression,result,diagram]=model?.example(sample+1)??[];
  const worked=model?.example(sample===0?2:1);
  const nextExample=tr("Contoh berikutnya","Next example","下一個範例");
  const exampleVoice=useRef<()=>void>();
  useEffect(()=>()=>exampleVoice.current?.(),[]);
  const meaning=word && (bahasa==="id"?word[2]:word[3]);
  const focusActivity=()=>{
    requestAnimationFrame(()=>{
      const bounds=stage.current?.getBoundingClientRect();
      if(bounds && (bounds.top<0 || bounds.bottom>window.innerHeight-85)) stage.current?.scrollIntoView({block:"start"});
    });
  };
  function explore(i:number){
    exampleVoice.current?.();
    setChallenge(undefined);setWrong(undefined);setHint(false);setBuilt([]);setSample(i);setWon(false);
  }
  function hearWord(i:number){
    explore(i);
    if(bisa){
      try { exampleVoice.current=ucapkan(words[i][0],false,true) }
      catch { /* The written example is still available. */ }
    }
  }
  function start(){
    // The language puzzles rehearse the selected line. Math uses a fresh input.
    const i=math?acak([0,1,2,3,4].filter(n=>n!==sample))[0]:sample;
    explore(i);
    if(lesson){
      const order=acak(tokens.map((_,j)=>j));
      if(order.every((k,j)=>k===j)) order.push(order.shift()!);
      setChallenge(order);
    }else{
      const other=acak([0,1,2,3,4].filter(n=>n!==i));
      setChallenge(acak([i,...other.slice(0,2)]));
    }
    focusActivity();
  }
  function pick(i:number){
    const correct=lesson?tokens[i]===tokens[built.length]:i===sample;
    setWrong(correct?undefined:i);
    if(!correct){answerSound(false);return}
    if(lesson){
      setBuilt([...built,i]);
      if(built.length+1<tokens.length) return;
    }
    answerSound(true);
    setWon(true); setHint(false); earn(); focusActivity();
  }
  const hintLabel=tr("Petunjuk","Hint","提示");
  const mapLabel=tr("Lihat peta","View map","查看地圖");
  const turn=tr("Giliranmu","Your turn","換你試試");
  const tip=exercise?(math?tr("Pilih hasilnya.","Pick the missing result.","找出正確答案。"):zh?
    tr("Isi bagian yang kosong.","Fill in the missing word.","找出空格中的詞。"):
    tr("Susun kalimat dengan mengetuk kata.","Tap the words in sentence order.","依順序點選單字，組成句子。")):
    math?tr("Ketuk papan atau geser untuk mengubah angka.","Tap the board or slide to change the numbers.","點選白板或滑動來改變數字。"):
    zh?tr("Pilih kata lalu ketuk bagian kalimat untuk melihat artinya.","Pick a word, then tap the sentence to explore its meaning.","選一個詞，再點例句中的詞看解釋。"):
    tr("Pilih gambar. Ketuk kata untuk mendengar dan melihat artinya.","Pick a picture. Tap any word to hear it and see its meaning.","選一張圖，再點選單字聽發音、看意思。");
  function option(i:number,label:ReactNode,disabled=false){
    return <button key={i} type="button" className="lab-option" data-wrong={i===wrong} disabled={disabled}
      onClick={()=>pick(i)}>{label}</button>;
  }
  return <div ref={stage} className="lab-activity" data-won={won}>
    <div className="lab-explain">
      <Lebah ukuran={80}/>
      <p>{zh?idea.split(/(\p{Script=Han}+)/u).map((part,i)=>i%2?<Pinyin key={i} text={part} show={pinyin}/>:part):idea}</p>
      {zh&&<PinyinSwitch active={pinyin} toggle={toggle}/>}
    </div>
    <div className="lab-scene">
      <div className="lab-board">
        {model?<div className="lab-numbers" aria-live="polite">
          {typeof diagram==="string"?<div className="lab-formula" key={sample}>{diagram}</div>:diagram&&<TheoryDiagram data={diagram}/>}
          <p>{expression} {/[≈→…]$/.test(expression!)?"":"="} <strong key={sample}>{exercise?"?":result}</strong></p>
          {!challenge&&<button type="button" className="lab-flip" aria-label={nextExample} onClick={()=>explore((sample+1)%5)}/>}
        </div>:<>
          <div className="lab-sentence" aria-live="polite">
            {lesson&&<div className="lab-picture" key={cue} aria-hidden="true">{cue}</div>}
            {word&&<div className="lab-word">
              {(!exercise||hint)&&<strong><WordSentence text={word[0]} term={[word[2],word[3]]} show={pinyin}/></strong>}
              <small>{meaning}</small>
            </div>}
            {exercise&&!hint ? zh?<Pinyin text={word[4]} show={pinyin}/>:<span className="lab-slots" lang="en">{tokens.map((_,i)=>
              <span className={built[i]===undefined?"empty":""} key={i}>{built[i]===undefined?"···":tokens[built[i]]}</span>)}</span>
              : <WordSentence text={sentence} show={pinyin} english={!zh}/>}
          </div>
          <Listen key={sentence} text={sentence} zh={zh}/>
        </>}
      </div>
    </div>
    <div className="lab-play">
      {won?<div className="lab-victory" role="status">
        <Star/><div><b>{replay?tr("Hebat, kamu berhasil lagi!","You did it again!","又成功了！"):tr("Kamu dapat bintang!","You earned a star!","你獲得一顆星！")}</b>
        <p>{tr("Coba contoh lain atau kembali ke peta.","Try another example or visit the map.","可以換個例子，或回到地圖。")}</p></div>
      </div>:<>
        <p className="lab-instruction">{exercise&&<b>{turn} · </b>}{tip}</p>
        {challenge?<div className="lab-choices">
          {challenge.map(i=>option(i,lesson?tokens[i]:model?model.example(i+1)[1]:<Pinyin text={words[i][0]} reading={words[i][1]} show={pinyin}/>,built.includes(i)))}
        </div>:model?<div className="lab-slider">
          <button type="button" disabled={sample===0} onClick={()=>explore(sample-1)} aria-label={tr("Kurangi","Decrease","減少")}>−</button>
          <input type="range" min="1" max="5" step="1" value={sample+1} aria-label={tr("Contoh","Example","範例")} onChange={e=>explore(Number(e.target.value)-1)}/>
          <button type="button" disabled={sample===4} onClick={()=>explore(sample+1)} aria-label={tr("Tambah","Increase","增加")}>+</button>
        </div>:<div className="lab-examples">
          {lesson?lesson.lines.map((line,i)=><button type="button" key={line} aria-pressed={sample===i} onClick={()=>explore(i)}
            aria-label={line.substring(line.indexOf(" ")+1)}>{line.split(" ")[0]}</button>):
            words.map(([text,reading],i)=><button type="button" data-no-tap key={text} aria-pressed={sample===i} onClick={()=>hearWord(i)}>
              <Pinyin text={text} reading={reading} show={pinyin}/></button>)}
        </div>}
        {worked && hint && <div className="lab-hint" role="status">
          <p>{mathTip(topic,bahasa)}</p>
          <span>{tr("Contoh lain","Another example","另一個例子")} · {worked[0]} {/[≈→…]$/.test(worked[0])?"":"="} {worked[1]}</span>
        </div>}
        {wrong!==undefined&&<p className="lab-try" role="status">{tr("Coba lagi. Buka petunjuk jika perlu.","Try again. Use the hint if you need it.","再試一次，需要時可以看提示。")}</p>}
      </>}
      <div className="lab-footer">
        {exercise?<><button type="button" className="lab-soft" onClick={()=>explore(sample)}>{tr("Kembali","Go back","返回")}</button>
          <button type="button" className="lab-main" aria-pressed={hint} onClick={()=>{setHint(!hint);focusActivity()}}>{hint?tr("Tutup petunjuk","Hide hint","收起提示"):hintLabel}</button></>:
        won?<><button type="button" className="lab-soft" onClick={()=>{setReplay(true);explore((sample+1)%(lesson?.lines.length??5))}}>{tr("Coba lagi","Play again","再玩一次")}</button>
          <button type="button" className="lab-main" onClick={advance??onMap}>{advance?t.sesudahTopik:mapLabel}<Ikon nama="maju"/></button></>:
        <><button type="button" className="lab-soft" onClick={onMap}><Ikon nama="rumah"/>{mapLabel}</button>
          <button type="button" className="lab-main" onClick={start}>{turn}<Ikon nama="maju" tebal={3}/></button></>}
      </div>
    </div>
  </div>
}
