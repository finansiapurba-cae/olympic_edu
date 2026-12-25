import { useEffect, useState } from "react";
import { muatSoal } from "../data/bank";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { pickReview, unlocked } from "../lib/garden";
import { RUMPUN, mapelRumpun } from "../lib/mapel";
import { selangSeling } from "../lib/util";
import { MADU_KEBUN, jawabKebun } from "../lib/misi";
import { susunJalur, tanggalLokal } from "../lib/jalur";
import type { Huruf, Soal } from "../types";
import type { ActivityProps } from "./Activities";
import BibiQuestion, { Explanation } from "./BibiQuestion";
import Bunga from "./Bunga";
import { PinyinSwitch } from "./Pinyin";

export default function Daily({grade,limit,progress,update,onJawab}: ActivityProps & {limit?:number; onJawab?:(soal:Soal,pilihan:Huruf,benar:boolean)=>void}) {
  const { t, bahasa } = useBahasa();
  const tr = translate(bahasa);
  const [day] = useState(()=>tanggalLokal());
  const [cards,setCards] = useState<Soal[]>([]);
  const [error,setError] = useState(false);
  const [pinyin,setPinyin] = useState(true);
  const session = progress.daily?.[grade];
  const picks = session?.day === day ? session.picks : [];
  const [i,setIndex] = useState(picks.length);
  const [initial] = useState(progress);
  useEffect(()=>{
    let active = true;
    const saved = initial.daily?.[grade];
    Promise.all(RUMPUN.map(async group=>{
      const pools = await Promise.all(mapelRumpun(group).map(async subject=>
        unlocked(susunJalur(grade, await muatSoal(grade,subject)),initial,limit)));
      // Biology, chemistry and physics take turns inside the science pool.
      return selangSeling(pools);
    })).then(pools=>{
      if (!active) return;
      if (saved?.day===day) {
        const available = new Map(pools.flat().map(q=>[q.id,q]));
        const questions = saved.ids.map(id=>available.get(id));
        if (questions.length!==6 || questions.some(q=>!q)) return setError(true);
        setCards(questions as Soal[]);
      } else setCards(pickReview(initial,day,pools));
    }).catch(()=>{ if (active) setError(true); });
    return ()=>{ active=false; window.speechSynthesis?.cancel(); };
  },[day,grade,limit,initial]);

  if (error) return <p role="alert" className="p-5">{tr("Tutup dan coba lagi.","Close and try again.","請關閉後再試。")}</p>;
  if (!cards.length) return <p className="p-5">{t.jalurMemuat}</p>;
  const q = cards[i];
  const pick = picks[i];
  const score = picks.filter((h,n)=>h===cards[n].kunci).length;
  const next = (n:number) => {window.speechSynthesis?.cancel();setIndex(n);};
  if (!q) return <div className="bee-scroll daily-end">
    <Bunga nomor={grade} selesai={6} total={6}/>
    <h3>{tr("Bunga hari ini mekar!","Today’s flower bloomed!","今天的花開了！")}</h3>
    <p>{score}/6 {tr("benar","correct","題答對")} · +{MADU_KEBUN} {t.jalurMadu.toLowerCase()} · {session?.blooms} {tr("bunga",session?.blooms===1 ? "flower grown" : "flowers grown","朵花")}</p>
    <p>{tr("Besok ada campuran soal baru. Bungamu tetap tumbuh meski kamu beristirahat.","Come back tomorrow for a new mix. Your flowers stay safe on days off.","明天再來練習六題。休息幾天也不會失去花朵。")}</p>
    <button className="bee-main" onClick={()=>next(0)}>{tr("Tinjau jawaban","Review answers","查看答案")}</button>
  </div>;
  const hints = q.mapel==="zh" && (!!q.suaraAkhir || !!pick);
  return <>
    <div className="bee-scroll garden-quiz" key={i}>
      <div className="bee-row"><strong>{t.mapelTab[q.mapel ?? "mtk"]} · {i+1}/6</strong>
        {hints && <PinyinSwitch active={pinyin} toggle={()=>setPinyin(!pinyin)}/>}
      </div>
      <div className="growth-dots" aria-hidden="true">{cards.map((item,n)=><i key={item.id} className={picks[n]?"filled":""}/>)}</div>
      {i===0 && !pick && <p>{tr("Jawab enam soal untuk menyiram bunga. Hati aman.","Water a flower with six answers. No hearts lost.","答六題就能澆花，不扣愛心。")}</p>}
      <BibiQuestion q={q} pick={pick} pinyin={hints && pinyin}
        choose={h=>{ if(pick) return; update(p=>jawabKebun(p,grade,day,cards,i,h)); onJawab?.(q,h,h===q.kunci); }}/>
      {pick && <div role="status" className="bee-reveal">
        <strong>{pick===q.kunci ? tr("Benar!","Nice work!","答對了！") : tr("Coba lihat lagi","Let’s look again","再看一次")}</strong>
        <Explanation q={q} pinyin={pinyin}/>
      </div>}
    </div>
    {pick && <div className="bee-foot"><button className="bee-main" onClick={()=>next(i+1)}>
      {i===5 ? tr("Lihat bunga","See your flower","看看花朵") : tr("Lanjut","Next","下一題")} →
    </button></div>}
  </>;
}
