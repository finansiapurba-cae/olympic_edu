import { MandarinVisual } from "./ExamVisual";
import { Pictograms } from "./Picture";
import SoundCheck from "./SoundCheck";
import { Pinyin, PinyinSwitch } from "./Pinyin";
import { useEffect, useRef, useState } from "react";
import { useBahasa } from "../i18n";
import TombolSuara from "./Suara";

import { tocflTests, readBook, score as paperScore, sections, type Section, type Attempt, type RecordBook } from "../lib/papers";
import { bandASelectionKey, practiceKey } from "../lib/practice";
import { PaperPicker, usePaperIndex } from "./PaperPicker";
import BandASets from "./BandASets";
import { ModeSwitch } from "./TopicSets";
import examReadings from "../data/bandAPinyin.json";

const dictionary:Record<string,string>=examReadings;

function load(key:string, index:number): RecordBook {
  try { return readBook(JSON.parse(localStorage.getItem(key) ?? "{}"), Date.now(),index); }
  catch { return {}; }
}

type Props={storageKey:string; trial?:boolean; onLangganan?:()=>void};
export default function Tocfl(props:Props) {
  const [testIndex,select]=usePaperIndex(bandASelectionKey(props.storageKey),tocflTests.length);
  const [small,setSmall]=useState(true);
  return <>
    <ModeSwitch small={small} change={setSmall}/>
    {small ? <BandASets {...props}/> : <BandAPaper key={practiceKey(props.storageKey,testIndex)} {...props} testIndex={testIndex} select={select} />}
  </>;
}

function BandAPaper({storageKey,trial,onLangganan,testIndex,select}:Props & {testIndex:number;select:(i:number)=>void}) {
  const { bahasa, t } = useBahasa();
  const tr = (id:string,en:string,zh:string) => ({id,en,zh})[bahasa];
  const key = practiceKey(storageKey,testIndex);
  const papers=tocflTests[testIndex];
  const score=(a:Attempt,s:Section)=>paperScore(a,s,testIndex);
  const paper = useRef<HTMLDivElement>(null);
  const [book, setBook] = useState(() => load(key,testIndex));
  const [section, setSection] = useState<Section | null>(null);
  const [now,setNow] = useState(Date.now);
  const [confirm,setConfirm] = useState(false);
  const [hints,setHints] = useState(false);
  const [showText,setShowText] = useState(false);
  const [saveError,setSaveError] = useState(false);
  const label = (s:Section) => s==="mini" ? "Mini TOCFL" : s==="listening" ? tr("Menyimak","Listening","聽力") : tr("Membaca","Reading","閱讀");
  const minutes = (s:Section) => s==="mini" ? 8 : s==="listening" ? 50 : 60;
  const reminder = tr("Waktu ujian lengkap tetap berjalan saat kamu keluar.", "The full exam timer keeps running when you leave.", "離開後完整測驗仍會計時。");
  const stars = (a: Attempt) => {
    const points = score(a,"mini");
    const earned = points>=9 ? 3 : points>=6 ? 2 : points ? 1 : 0;
    return <span className="mini-stars" aria-hidden="true">{"★".repeat(earned)}{"☆".repeat(3-earned)}</span>;
  };
  const result = tr("Tinjau jawaban","Review answers","查看答案");
  const start = tr("Mulai","Start","開始");
  const titles = [
    tr("Pilih deskripsi gambar","Choose the spoken description","看圖回答"),
    tr("Pilih gambar yang cocok","Match the dialogue","問答理解"),
    tr("Dengarkan dan pilih gambar","Listen and choose a picture","對話理解"),
    tr("Dengarkan percakapan","Listen to the conversation","對話"),
    tr("Pilih gambar yang cocok","Match the sentence","單句理解"),
    tr("Pilih kalimat yang cocok","Describe the picture","看圖釋義"),
    tr("Lengkapi kalimat","Fill the gap","選詞填空"),
    tr("Lengkapi paragraf","Complete the paragraph","完成段落"),
    tr("Baca pengumuman","Read the notice","閱讀理解"),
  ];
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(book)); }
    catch { setSaveError(true); }
  }, [key,book]);
  useEffect(()=>{
    const timer = setInterval(()=>setNow(Date.now()),500);
    return ()=>clearInterval(timer);
  },[]);
  useEffect(()=>{
    for (const s of ["listening","reading"] as const) {
      const a = book[s];
      if (a && !a.submitted && now>=a.end) {
        setBook(prev=>({...prev,[s]:{...a,submitted:true}}));
        if (section===s) setConfirm(false);
      }
    }
  },[book,now,section]);
  useEffect(()=>{
    if (section && window.innerWidth < 640) paper.current?.scrollIntoView({block:"start"});
  },[section]);
  // Only count visible practice time. The full papers keep their wall-clock deadline.
  useEffect(() => {
    if (section !== "mini" || book.mini?.submitted) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setBook(prev => {
        const a = prev.mini;
        if (!a || a.submitted) return prev;
        const remaining = Math.max(0,(a.remaining ?? 0) - 1);
        return {...prev, mini: {...a, remaining, submitted: remaining===0}};
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [section, book.mini?.submitted]);
  const [pending,setPending] = useState<{s:Section;fresh:boolean}>();
  const open = (s:Section, fresh=false, readingMode?:boolean) => {
    if (trial && s !== "mini") return onLangganan?.();
    setConfirm(false);
    if ((!book[s] || fresh) && readingMode===undefined && papers[s].some(q=>q.audio)) {
      setPending({s,fresh}); return;
    }
    setPending(undefined);
    setHints(false);
    setShowText(!!(readingMode ?? book[s]?.readingMode));
    if (!book[s] || fresh) {
      const a:Attempt = {layout:2,remaining:s==="mini" ? minutes(s)*60 : undefined,end:Date.now()+minutes(s)*60000,index:0,answers:Array(papers[s].length).fill(-1),assisted:!!readingMode,readingMode,submitted:false};
      setBook({...book,[s]:a});
      setNow(Date.now());
    }
    setSection(s);
  };
  const warning = saveError && <p role="alert">{tr("Progres hanya tersimpan di layar ini.","Progress is only available on this screen.","目前無法儲存進度。")}</p>;
  if (pending) return <SoundCheck chinese start={mode=>open(pending.s,pending.fresh,mode)} cancel={()=>setPending(undefined)}/>;
  if (!section) return (
    <section className="mandarin exam">
      <h1>TOCFL · Band A</h1>
      <p>{tr("Simulasi mandiri dengan soal orisinal. Skor latihan tidak resmi. Hasil mencatat penggunaan bantuan pelafalan atau transkrip.",
        "Original, unofficial practice. Your result records whether you used pronunciation guides or a transcript.",
        "自編模擬題，成績僅供練習。結果會記錄是否使用標音或文字稿。")}</p>
      <p>{reminder}</p>
      <PaperPicker title="TOCFL" index={testIndex} count={tocflTests.length} select={select} />
      {warning}
      <div className="exam-list">
        {sections.map(s=>{
          const locked = trial && s !== "mini";
          const a=locked ? undefined : book[s];
          const count = papers[s].length;
          return <article key={s}>
            <h2>{locked && "🔒 "}{label(s)}</h2>
            {s==="mini" && <p>{tr("5 menyimak + 5 membaca · Jeda otomatis saat keluar", "5 listening + 5 reading · Pauses when you leave", "聽力和閱讀各五題，離開時自動暫停")}</p>}
            <p>{t.jalurNSoal(count)} · {minutes(s)} {tr("menit","min","分鐘")}</p>
            {a && <strong>{a.submitted ? <>{score(a,s)} / {count} {s==="mini" && stars(a)}</> : a.answers.filter(x=>x>=0).length+" / "+count+" "+tr("dijawab","answered","已作答")}</strong>}
            <div className="tools mt-4">
              <button className="primary" onClick={()=>open(s)}>{locked ? t.jalurBerlangganan : a?.submitted ? result : a ? tr("Lanjutkan","Resume","繼續") : start} →</button>
              {a?.submitted && <button className="soft" onClick={()=>open(s,true)}>{tr("Ulangi","Retake","重考")}</button>}
            </div>
          </article>;
        })}
      </div>
      {!trial && book.reading?.submitted && book.listening?.submitted && (
        <h2>{tr("Skor latihan","Practice score","練習分數")} · {score(book.reading,"reading")+score(book.listening,"listening")} / 100</h2>
      )}
      <a href="https://tocfl.edu.tw/tocfl/index.php/exam/test/page/1" target="_blank" rel="noreferrer" className="text-blue-700 underline">
        {tr("Contoh resmi TOCFL","Official TOCFL samples","官方模擬試題")} ↗
      </a>
    </section>
  );

  const a=book[section]!;
  const items=papers[section];
  const i=a.index, q=items[i], picked=a.answers[i];
  const prompt=q.text || q.audio || "";
  const left=section==="mini" ? a.remaining ?? 0 : Math.max(0, Math.ceil((a.end-now)/1000));
  const answered=a.answers.filter(x=>x>=0).length;
  const update=(patch:Partial<Attempt>)=>{
    if (section!=="mini" && !a.submitted && Date.now()>=a.end) return setNow(Date.now());
    setBook(prev => {
      const current = prev[section]!;
      if (current.submitted && !a.submitted) return prev;
      return {...prev,[section]:{...current,...patch}};
    });
  };
  const jump=(index:number)=>{
    setShowText(!!a.readingMode);
    setConfirm(false);
    update({index});
    paper.current?.scrollIntoView({block:"start"});
  };
  const letters = "ABCDEF";
  return (
    <section className="mandarin exam">
      <div ref={paper} className="library-heading">
        <button className="soft" onClick={()=>{ if (a.submitted || section==="mini" || window.confirm(reminder)) setSection(null); }}>← TOCFL</button>
        <strong>{tr("Tes ","Test ","試卷 ")}{testIndex+1} · {label(section)} · {a.submitted ? <>{score(a,section)}/{items.length} {section==="mini" && stars(a)}</> : answered+"/"+items.length+" "+tr("dijawab","answered","已作答")}</strong>
        {!a.submitted && <strong className="tabular-nums">{Math.floor(left/60)}:{String(left%60).padStart(2,"0")}</strong>}
      </div>
      {warning}
      {!a.submitted && section !== "mini" && <p className="text-sm">{reminder}</p>}
      {a.assisted && <small>{tr("Dengan bantuan teks","Assisted practice","輔助練習")}</small>}
      <div className="paper">
        <article>
          <small>{i+1} / {items.length} · {titles[q.part-1]}</small>
          {q.image && <div className="picture"><Pictograms text={q.image}/></div>}
          {q.audio && <div className="tools">
            <TombolSuara key={i} chinese teks={q.audio} autoPlay={!a.submitted && !a.readingMode}
              fallback={tr("Suara tidak tersedia. Gunakan teks bantuan.","Audio unavailable. Use transcript help.","無法播放，請使用文字提示。")} />
            {!a.submitted && <button className="soft" aria-pressed={showText} onClick={()=>{
              setShowText(!showText); update({assisted:true});
            }}>{tr("Teks bantuan","Transcript help","文字提示")}</button>}
          </div>}
          <div>
            <PinyinSwitch active={hints} toggle={()=>{
              if (!a.submitted) update({assisted:true});
              setHints(!hints);
            }} />
          </div>
          {(q.text || (q.audio && (hints || showText || a.submitted))) && (
            <p className="prompt"><Pinyin text={prompt} reading={dictionary[prompt]} show={hints} /></p>
          )}
          <MandarinVisual item={q}/>
          <div className="options">
            {q.choices.map((answer,n)=>(
              <button key={n} disabled={a.submitted} aria-pressed={n===picked}
                className={a.submitted && n===q.answer ? "right" : a.submitted && n===picked ? "wrong" : ""}
                onClick={()=>update({answers:a.answers.map((x,k)=>k===i?n:x)})}>
                <b>{letters[n]}{q.spokenOptions && " · "+(n+1)}</b> {(!q.spokenOptions || showText || a.submitted || hints) && (/\p{Extended_Pictographic}/u.test(answer) ? <span><Pictograms text={answer}/></span> : <Pinyin text={answer} reading={dictionary[answer]} show={hints} />)}
              </button>
            ))}
          </div>
          {a.submitted && <div className="review" role="status">
            <strong>{picked<0 ? tr("Kosong","Unanswered","未作答") : picked===q.answer ? "✓" : "✗ "+letters[picked]} · {tr("Jawaban","Answer","答案")} {letters[q.answer]}</strong>
            <p><Pinyin text={q.clue} reading={dictionary[q.clue]} show={hints} /></p>
          </div>}
          <div className="tools page-nav mt-5">
            <button className="soft" disabled={i===0} onClick={()=>jump(i-1)}>← {tr("Sebelumnya","Previous","上一題")}</button>
            {i<items.length-1 && <button className="primary" onClick={()=>jump(i+1)}>{tr("Lanjut","Next","下一題")} →</button>}
          </div>
        </article>
        <aside>
          <div className="answer-grid">
            {items.map((item,k)=>(
              <button key={k} aria-current={k===i?"step":undefined} onClick={()=>jump(k)}
                className={a.submitted ? a.answers[k]===item.answer?"right":"wrong" : a.answers[k]>=0?"answered":""}>{k+1}</button>
            ))}
          </div>
          {!a.submitted && (confirm ? (
            <div className="tools mt-4">
              <p>{items.length-answered} {tr("kosong. Selesai?","unanswered. Finish?","題未作答。確定交卷？")}</p>
              <button className="primary" onClick={()=>{update({submitted:true,index:0});setConfirm(false);setShowText(false);paper.current?.scrollIntoView({block:"start"})}}>{tr("Ya, selesai","Yes, submit","確認交卷")}</button>
              <button className="soft" onClick={()=>setConfirm(false)}>{tr("Batal","Cancel","取消")}</button>
            </div>
          ) : <button className="soft mt-4 w-full" onClick={()=>setConfirm(true)}>{tr("Selesaikan tes","Submit section","交卷")}</button>)}
        </aside>
      </div>
    </section>
  );
}
