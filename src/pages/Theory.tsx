import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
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

const BibiFilm = lazy(()=>import("../components/BibiFilm"));

function Star({filled=true}:{filled?:boolean}){
  return <svg aria-hidden="true" viewBox="0 0 48 48" className="lab-star">
    <path d="M21 6Q24 0 27 6L32 15 43 17Q48 18 44 23L36 31 38 42Q38 46 33 44L24 39 14 44Q9 46 10 41L12 31 4 23Q0 18 6 17L16 15Z" strokeWidth="2.5" strokeLinejoin="round"
      stroke={filled?"#cf740c":"#abc0d8"} fill={filled?"#ffc52f":"#e8f0fc"}/>
    {filled&&<path d="M19 19 24 9M10 21 14 20" strokeWidth="3" strokeLinecap="round" stroke="#fff5bf"/>}
  </svg>
}

interface TheoryProps {
  unit:Unit;
  quick:boolean;
  collected:boolean;
  onMap:()=>void;
  earn:()=>void;
  watched:()=>void;
  advance?:()=>void;
  pinyin:boolean;
  toggle:()=>void;
}

export default function Theory({unit,quick,collected,onMap,earn,watched,advance,pinyin,toggle}:TheoryProps){
  const subject=unit.soal[0].mapel??"mtk";
  const dialog=useRef<HTMLDialogElement>(null);
  const {t,bahasa}=useBahasa();
  const tr=translate(bahasa);
  useLayoutEffect(()=>{
    const node=dialog.current!;
    const previous=document.body.style.overflow;
    document.body.style.overflow="hidden";
    node.showModal();
    return ()=>{node.close();document.body.style.overflow=previous};
  },[]);
  return <dialog ref={dialog} className="theory" aria-labelledby="theory-heading"
    onCancel={event=>{event.preventDefault();onMap()}}>
    <div className="lab-book">
      <div className="lab-heading">
        <div>
          <small>{quick?tr("Tantangan singkat","Quick challenge","小挑戰"):t.menuTeori}</small>
          <h2 id="theory-heading">{unit.topik[0][bahasa]}{collected&&<Star/>}</h2>
        </div>
        <button type="button" aria-label={tr("Kembali ke peta","Back to map","回到地圖")} onClick={onMap}><Ikon nama="silang" tebal={3}/></button>
      </div>
      {isSains(subject) ? <ScienceTheory unit={unit} subject={subject} quick={quick} star={<Star/>} replay={collected}
        earn={earn} onMap={onMap} advance={advance}/> :
      <Activity unit={unit} collected={collected} subject={subject} quick={quick}
        pinyin={pinyin} toggle={toggle} earn={earn} onMap={onMap} advance={advance} watched={watched}/>}
    </div>
  </dialog>;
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

function Activity({quick,watched,unit,collected,subject,pinyin,toggle,earn,onMap,advance}:{
  unit:Unit;quick:boolean;watched:()=>void;collected:boolean;subject:Mapel;pinyin:boolean;toggle:()=>void;earn:()=>void;onMap:()=>void;advance?:(()=>void);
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
  const [watch,setWatch]=useState(false);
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
  const opened=useRef(false);
  useEffect(()=>{
    if(quick&&!opened.current){
      opened.current=true;
      start();
    }
  },[quick]);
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
      {!challenge ? <button type="button" className="lab-watch" onClick={()=>{exampleVoice.current?.();setWatch(true)}}>
        <Lebah ukuran={64}/>
        <span aria-hidden="true">▶</span>
        {tr("Tonton Bibi","Watch Bibi","看比比教學")}
      </button> : <Lebah ukuran={80}/>}
      <p>{zh?idea.split(/(\p{Script=Han}+)/u).map((part,i)=>i%2?<Pinyin key={i} text={part} show={pinyin}/>:part):idea}</p>
      {zh&&<PinyinSwitch active={pinyin} toggle={toggle}/>}
    </div>
    {watch&&<Suspense fallback={<p className="text-center">{t.jalurMemuat}</p>}>
      <BibiFilm unit={unit} subject={subject} pinyin={pinyin} toggle={toggle}
        watched={watched} close={()=>setWatch(false)} practice={()=>{setWatch(false);start()}}/>
    </Suspense>}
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
          <button type="button" className="lab-main" onClick={advance??onMap}>{advance?tr("Latihan","Practice","練習"):mapLabel}<Ikon nama="maju"/></button></>:
        <><button type="button" className="lab-soft" onClick={onMap}><Ikon nama="rumah"/>{mapLabel}</button>
          <button type="button" className="lab-main" onClick={start}>{turn}<Ikon nama="maju" tebal={3}/></button></>}
      </div>
    </div>
  </div>
}
