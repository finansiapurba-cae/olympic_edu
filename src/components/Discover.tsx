import { useReadingPreference } from "./ReadingPreference";
import readings from "../data/pinyin.json";
import { answerSound } from "./AnswerSound";
import { useState } from "react";
import { MADU_GAME } from "../config/games";
import { blooms } from "../data/characters";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { catatLain, type HasilPermainan } from "../lib/permainan";
import { acak } from "../lib/util";
import Bunga from "./Bunga";
import { Bintang, Hadiah, Percikan, useGame, useSesiGame } from "./Permainan";
import { Pinyin, PinyinSwitch } from "./Pinyin";
import TombolSuara from "./Suara";
import { Speak } from "./BibiQuestion";
import WordSentence, { WordHint } from "./WordSentence";

/** One star for every four characters in the collection. */
export const bintangHanzi = (jumlah: number) => Math.min(3, Math.floor(jumlah / 4));

/** Kebun Hanzi: combine two parts into a character and collect all twelve. */
export default function Discover() {
  const {bahasa} = useBahasa();
  const tr = translate(bahasa);
  const {progress, update, grade} = useGame();
  const {mulai, selesai, badge} = useSesiGame("grow");
  const collected = blooms.map(b => progress.discoveries?.[b.flower]);
  const owned = collected.filter(Boolean).length;
  const [n,setIndex] = useState(()=>Math.max(0,collected.findIndex(x=>!x)));
  const {shown: pinyin, toggle: togglePinyin} = useReadingPreference();
  const [done,setDone] = useState(false);
  const [wrong,setWrong] = useState<string>();
  const [misses,setMisses] = useState(0);
  const [hasil,setHasil] = useState<HasilPermainan>();
  const [parts,setParts] = useState(()=>acak([...blooms[n].options]));
  const b = blooms[n];
  const finish = () => {
    setWrong(undefined);
    setDone(true);
    const clean = !misses;
    update(p => catatLain(p, grade, "zh", "mudah", clean));
    if (progress.discoveries?.[b.flower]) return;
    update(p => ({...p, discoveries:{...p.discoveries,[b.flower]:true}}));
    setHasil(selesai({kunci:"hanzi", benar:Number(clean), dijawab:1, nilai:owned+1, bintang:bintangHanzi(owned+1), madu:MADU_GAME.grow.main}));
  };
  const pick = (part: string) => {
    answerSound(part===b.add);
    if (part===b.add) return finish();
    setWrong(part);
    setMisses(misses+1);
  };
  const go = (i:number) => {
    window.speechSynthesis?.cancel();
    mulai();
    setWrong(undefined);
    setMisses(0);
    setDone(false);
    setHasil(undefined);
    setParts(acak([...blooms[i].options]));
    setIndex(i);
  };
  const good = tr("Bagus!","Nicely done!","做得好！");
  const retry = tr("Coba lagi","Try again","再試一次");
  // The next seed that is still missing, or simply the next one when all have bloomed.
  const after = [...blooms.keys()].map(i=>(n+1+i)%blooms.length);
  const upcoming = after.find(i=>!collected[i] && i!==n) ?? (n+1)%blooms.length;
  return <>
    <div key={n} className="bee-scroll discover">
      <div className="bee-row">
        <strong>{tr("Benih","Seed","種子")} {n+1}/{blooms.length} <Bintang jumlah={bintangHanzi(owned)}/></strong>
        <PinyinSwitch active={pinyin} toggle={togglePinyin}/>
      </div>
      <p className="case-question">{tr("Tumbuhkan aksara untuk","Grow the character for","種出表示這個意思的字")} “{tr(...b.meaning)}”</p>
      <div className={"seed-scene"+(done?" blooming":"")}>
        <div className={b.above?"vertical-seeds":"seeds"} lang="zh-Hant">
          <b>{b.seed}</b><b>{done ? b.add : "?"}</b>
        </div>
        <span>→</span>
        <div className="seed-result">{done && <Pinyin text={b.flower} show={pinyin}/>}
          <Bunga nomor={n+1} selesai={done?3:1} total={3}/></div>
        {done && <Percikan/>}
      </div>
      {done ? <>
        <div className="character-learn">
          <strong role="status">{good} · {tr(...b.meaning)}</strong>
          <TombolSuara chinese teks={b.flower}/>
          <p><span className="block"><WordHint/></span><WordSentence text={b.sentence} show={pinyin}/> <Speak text={b.sentence}/>
            {bahasa!=="zh" && <span className="kalimat-arti">{b.arti[bahasa==="id"?0:1]}</span>}</p>
        </div>
        {hasil && <Hadiah hasil={hasil} badge={badge}/>}
      </> : <>
        <p>{b.above ? tr("Pilih bagian bawah.","Pick the bottom part.","選下面的部件。") : tr("Pilih bagian kanan.","Pick the right-hand part.","選右邊的部件。")}</p>
        <div className="seed-options">{parts.map(part=>
          <button key={part} type="button" onClick={()=>pick(part)} className={wrong===part?"oops":""}>
            <Pinyin text={part} show={pinyin}/>
          </button>)}</div>
        {wrong && <p role="status">{retry}. {misses<2 ? tr("Petunjuk: aksara ini dibaca","Clue: this character is read","提示：這個字讀作")+" “"+(readings as Record<string,string>)[b.flower]+"”." : tr("Cari bagian","Look for the part","找找看這個部件")+" "+b.add}</p>}
      </>}
      <div className="album">
        <strong>{tr("Koleksi","Your collection","收藏")} · {owned}/{blooms.length}</strong>
        <div>{blooms.map((x,i)=><button key={x.flower} type="button" aria-current={i===n?"step":undefined} className={collected[i]?"owned":""}
          onClick={()=>go(i)}>{collected[i] ? x.flower : i+1}</button>)}</div>
      </div>
    </div>
    {done && <div className="bee-foot"><button type="button" className="bee-main" onClick={()=>go(upcoming)}>
      {owned===blooms.length ? tr("Main lagi","Play again","再玩一次") : tr("Benih berikutnya","Next seed","下一顆種子")} →
    </button></div>}
  </>;
}
