import { useReadingPreference } from "./ReadingPreference";
import { catatMisi } from "../lib/misi";
import readings from "../data/pinyin.json";
import { answerSound } from "./AnswerSound";
import { useState } from "react";
import { blooms } from "../data/characters";
import { mistakes } from "../data/mistakes";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import type { ActivityProps } from "./Activities";
import Bunga from "./Bunga";
import { Pinyin, PinyinSwitch } from "./Pinyin";
import TombolSuara from "./Suara";
import { Speak } from "./BibiQuestion";
import WordSentence, { WordHint } from "./WordSentence";

export default function Discover({mode,progress,grade,update}: ActivityProps & {mode:"find"|"grow"}) {
  const {bahasa} = useBahasa();
  const tr = translate(bahasa);
  const math = mode==="find";
  const puzzles = mistakes(grade,bahasa);
  const keys = math ? puzzles.map((_,i)=>grade+"-"+i) : blooms.map(b=>b.flower);
  const collected = keys.map(key=>progress.discoveries?.[key]);
  const [n,setIndex] = useState(()=>Math.max(0,collected.findIndex(x=>!x)));
  const {shown: pinyin, toggle: togglePinyin} = useReadingPreference();
  const [found,setFound] = useState(false);
  const [done,setDone] = useState(false);
  const [wrong,setWrong] = useState(-1);
  const [misses,setMisses] = useState(0);
  const puzzle = puzzles[n];
  const b = blooms[n];
  const finish = () => {
    setWrong(-1);
    setDone(true);
    update(p => catatMisi(p.discoveries?.[keys[n]] ? p : {...p, activities:(p.activities ?? 0)+1,
      discoveries:{...p.discoveries,[keys[n]]:true}}, "jelajah"));
  };
  const go = (i:number) => {
    window.speechSynthesis?.cancel();
    setWrong(-1);
    setFound(false);
    setMisses(0);
    setDone(false);
    setIndex(i);
  };
  const good = tr("Bagus!","Nicely done!","做得好！");
  const retry = tr("Coba lagi","Try again","再試一次");
  return <>
    <div key={n} className="bee-scroll discover">
      <div className="bee-row">
        <strong>{math ? tr("Kasus","Case","案件") : tr("Benih","Seed","種子")} {n+1}/{keys.length}</strong>
        {!math && <PinyinSwitch active={pinyin} toggle={togglePinyin}/>}
      </div>
      {math ? <>
        <p className="case-question">{puzzle.question}</p>
        <p>{found ? done ? good : tr("Pilih perbaikannya.","Choose the correction.","選出正確的算式。")
          : tr("Langkah Bibi mana yang salah?","Which step did Bibi get wrong?","Bibi 哪一步錯了？")}</p>
        <div className="case-lines">
          {puzzle.lines.map((line,i)=><button key={i} disabled={found}
            className={found && i===puzzle.index ? done?"correct":"fix" : !found && wrong===i?"oops":""}
            onClick={()=>{ answerSound(i===puzzle.index); if(i===puzzle.index){setFound(true);setWrong(-1);} else setWrong(i); }}>
            <b>{i+1}</b>{done && i===puzzle.index ? puzzle.repaired : line}
          </button>)}
        </div>
        {found && !done && <div className="case-lines repairs">
          {puzzle.fixes.map((line,i)=><button key={i} className={wrong===i?"oops":""}
            onClick={()=>{answerSound(line===puzzle.repaired); line===puzzle.repaired ? finish() : setWrong(i);}}>{line}</button>)}
        </div>}
        {done && <div className="bee-reveal" role="status">{puzzle.why}</div>}
        {wrong!==-1 && <p role="status">{found ? retry : tr("Yang itu sudah benar. Coba cek langkah lain.","That step works. Check the others.","這一步沒錯，看看其他步驟。")}</p>}
      </> : <>
        <p className="case-question">{tr("Tumbuhkan aksara untuk","Grow the character for","種出表示這個意思的字")} “{tr(...b.meaning)}”</p>
        <div className={"seed-scene"+(done?" blooming":"")}>
          <div className={b.above?"vertical-seeds":"seeds"} lang="zh-Hant">
            <b>{b.seed}</b><b>{done ? b.add : "?"}</b>
          </div>
          <span>→</span>
          <div className="seed-result">{done && <Pinyin text={b.flower} show={pinyin}/>}
            <Bunga nomor={n+1} selesai={done?3:1} total={3}/></div>
        </div>
        {done ? <div className="character-learn">
          <strong role="status">{good} · {tr(...b.meaning)}</strong>
          <TombolSuara chinese teks={b.flower}/>
          <p><span className="block"><WordHint/></span><WordSentence text={b.sentence} show={pinyin}/> <Speak text={b.sentence}/></p>
        </div> : <>
          <p>{b.above ? tr("Pilih bagian bawah.","Pick the bottom part.","選下面的部件。") : tr("Pilih bagian kanan.","Pick the right-hand part.","選右邊的部件。")}</p>
          <div className="seed-options">{Array.from(b.options,(part,i)=>
            <button key={part} onClick={()=>{answerSound(part===b.add); if(part===b.add) finish(); else {setWrong(i);setMisses(misses+1);}}} className={wrong===i?"oops":""}>
              <Pinyin text={part} show={pinyin}/>
            </button>)}</div>
          {wrong!==-1 && <p role="status">{retry}. {misses<2 ? tr("Petunjuk: aksara ini dibaca","Clue: this character is read","提示：這個字讀作")+" “"+(readings as Record<string,string>)[b.flower]+"”." : tr("Cari bagian","Look for the part","找找看這個部件")+" "+b.add}</p>}
        </>}
      </>}
      <div className="album">
        <strong>{math ? tr("Kasus selesai","Cases solved","已解開") : tr("Koleksi","Your collection","收藏")} · {collected.filter(Boolean).length}/{keys.length}</strong>
        <div>{keys.map((key,i)=><button key={key} aria-current={i===n?"step":undefined} className={collected[i]?"owned":""}
          onClick={()=>go(i)}>{collected[i] ? math ? "✓ "+(i+1) : key : i+1}</button>)}</div>
      </div>
    </div>
    {done && <div className="bee-foot"><button className="bee-main" onClick={()=>go((n+1)%keys.length)}>
      {n===keys.length-1 ? tr("Ulangi","Play again","再玩一次") : tr("Lanjut","Next","下一題")} →
    </button></div>}
  </>;
}
