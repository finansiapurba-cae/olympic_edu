import { Pinyin, PinyinSwitch } from "./Pinyin";
import { useEffect, useRef, useState } from "react";
import { listening, reading } from "../data/tocfl";
import { useBahasa } from "../i18n";
import TombolSuara from "./Suara";

type Section = "listening" | "reading";
type Attempt = {
  end: number;
  index: number;
  answers: number[];
  assisted: boolean;
  submitted: boolean;
};
type RecordBook = Partial<Record<Section,Attempt>>;

function load(key: string): RecordBook {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
    const book: RecordBook = {};
    for (const section of ["listening","reading"] as const) {
      const entry = saved[section];
      if (entry && Number.isFinite(entry.end) && Array.isArray(entry.answers) &&
          entry.answers.length === 50 && Number.isInteger(entry.index) && entry.index >= 0 && entry.index < 50) {
        book[section] = entry.end <= Date.now() ? {...entry, submitted:true} : entry;
      }
    }
    return book;
  } catch { return {}; }
}

function score(attempt: Attempt, section: Section) {
  return (section==="listening" ? listening : reading).filter((q,i)=>q.answer===attempt.answers[i]).length;
}

export default function Tocfl({storageKey}:{storageKey:string}) {
  const { bahasa, t } = useBahasa();
  const tr = (id:string,en:string,zh:string) => ({id,en,zh})[bahasa];
  const key = "oe-band-a-v1:" + storageKey;
  const paper = useRef<HTMLDivElement>(null);
  const [book, setBook] = useState(() => load(key));
  const [section, setSection] = useState<Section | null>(null);
  const [now,setNow] = useState(Date.now);
  const [confirm,setConfirm] = useState(false);
  const [hints,setHints] = useState(false);
  const [showText,setShowText] = useState(false);
  const [saveError,setSaveError] = useState(false);
  const label = (s:Section) => s==="listening" ? tr("Menyimak","Listening","聽力") : tr("Membaca","Reading","閱讀");
  const minutes = (s:Section) => s==="listening" ? 50 : 60;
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
  const open = (s:Section, fresh=false) => {
    setConfirm(false);
    setHints(false);
    setShowText(false);
    if (!book[s] || fresh) {
      const a:Attempt = {end:Date.now()+minutes(s)*60000,index:0,answers:Array(50).fill(-1),assisted:false,submitted:false};
      setBook({...book,[s]:a});
      setNow(Date.now());
    }
    setSection(s);
  };
  const warning = saveError && <p role="alert">{tr("Progres hanya tersimpan di layar ini.","Progress is only available on this screen.","目前無法儲存進度。")}</p>;
  if (!section) return (
    <section className="mandarin exam">
      <h1>TOCFL · Band A</h1>
      <p>{tr("Simulasi mandiri dengan soal orisinal. Skor latihan tidak resmi. Waktu tetap berjalan jika kamu keluar. Bantuan pinyin atau teks akan ditandai pada hasil.",
        "Original, unofficial practice. Your timer keeps running when you leave. Using pinyin or a transcript marks the attempt as assisted.",
        "自編模擬題，成績僅供練習。離開後仍會計時。開啟拼音或文字稿將標記為輔助練習。")}</p>
      {warning}
      <div className="exam-list">
        {(["listening","reading"] as const).map(s=>{
          const a=book[s];
          return <article key={s}>
            <h2>{label(s)}</h2>
            <p>{t.jalurNSoal(50)} · {minutes(s)} {tr("menit","min","分鐘")}</p>
            {a && <strong>{a.submitted ? score(a,s)+" / 50" : a.answers.filter(x=>x>=0).length+" / 50 "+tr("dijawab","answered","已作答")}</strong>}
            <div className="tools mt-4">
              <button className="primary" onClick={()=>open(s)}>{a?.submitted ? result : a ? tr("Lanjutkan","Resume","繼續") : start} →</button>
              {a?.submitted && <button className="soft" onClick={()=>open(s,true)}>{tr("Ulangi","Retake","重考")}</button>}
            </div>
          </article>;
        })}
      </div>
      {book.reading?.submitted && book.listening?.submitted && (
        <h2>{tr("Skor latihan","Practice score","練習分數")} · {score(book.reading,"reading")+score(book.listening,"listening")} / 100</h2>
      )}
      <a href="https://tocfl.edu.tw/tocfl/index.php/exam/test/page/1" target="_blank" rel="noreferrer" className="text-blue-700 underline">
        {tr("Contoh resmi TOCFL","Official TOCFL samples","官方模擬試題")} ↗
      </a>
    </section>
  );

  const a=book[section]!;
  const items=section==="listening" ? listening : reading;
  const i=a.index, q=items[i], picked=a.answers[i];
  const left=Math.max(0, Math.ceil((a.end-now)/1000));
  const answered=a.answers.filter(x=>x>=0).length;
  const update=(patch:Partial<Attempt>)=>{
    if (!a.submitted && Date.now()>=a.end) return setNow(Date.now());
    setBook({...book,[section]:{...a,...patch}});
  };
  const jump=(index:number)=>{
    setShowText(false);
    setConfirm(false);
    update({index});
    paper.current?.scrollIntoView({block:"start"});
  };
  const letters = "ABCDEF";
  return (
    <section className="mandarin exam">
      <div ref={paper} className="library-heading">
        <button className="soft" onClick={()=>setSection(null)}>← TOCFL</button>
        <strong>{label(section)} · {a.submitted ? score(a,section)+"/50" : answered+"/50 "+tr("dijawab","answered","已作答")}</strong>
        {!a.submitted && <strong className="tabular-nums">{Math.floor(left/60)}:{String(left%60).padStart(2,"0")}</strong>}
      </div>
      {warning}
      {a.assisted && <small>{tr("Dengan bantuan teks","Assisted practice","輔助練習")}</small>}
      <div className="paper">
        <article>
          <small>{i+1} / 50 · {titles[q.part-1]}</small>
          {q.image && <div className="picture">{q.image}</div>}
          {q.audio && <div className="tools">
            <TombolSuara key={i} chinese teks={q.audio} autoPlay={!a.submitted}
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
          {hints && <Pinyin text={q.text || q.audio} />}
          {(q.text || showText || a.submitted) && <p lang="zh-Hant" className="prompt">{q.text || q.audio}</p>}
          <div className="options">
            {q.choices.map((answer,n)=>(
              <button key={n} disabled={a.submitted} aria-pressed={n===picked}
                className={a.submitted && n===q.answer ? "right" : a.submitted && n===picked ? "wrong" : ""}
                onClick={()=>update({answers:a.answers.map((x,k)=>k===i?n:x)})}>
                <b>{letters[n]}{q.spokenOptions && " · "+(n+1)}</b> <span lang="zh-Hant">{q.spokenOptions && !showText && !a.submitted ? "" : answer}{hints && !q.spokenOptions && <Pinyin text={answer} />}</span>
              </button>
            ))}
          </div>
          {a.submitted && <div className="review" role="status">
            <strong>{picked<0 ? tr("Kosong","Unanswered","未作答") : picked===q.answer ? "✓" : "✗ "+letters[picked]} · {tr("Jawaban","Answer","答案")} {letters[q.answer]}</strong>
            <p lang="zh-Hant">{q.clue}</p>
            {hints && <Pinyin text={q.clue} />}
          </div>}
          <div className="tools mt-5">
            <button className="soft" disabled={i===0} onClick={()=>jump(i-1)}>← {tr("Sebelumnya","Previous","上一題")}</button>
            {i<49 && <button className="primary" onClick={()=>jump(i+1)}>{tr("Lanjut","Next","下一題")} →</button>}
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
              <p>{50-answered} {tr("kosong. Selesai?","unanswered. Finish?","題未作答。確定交卷？")}</p>
              <button className="primary" onClick={()=>{update({submitted:true,index:0});setConfirm(false);setShowText(false);paper.current?.scrollIntoView({block:"start"})}}>{tr("Ya, selesai","Yes, submit","確認交卷")}</button>
              <button className="soft" onClick={()=>setConfirm(false)}>{tr("Batal","Cancel","取消")}</button>
            </div>
          ) : <button className="soft mt-4 w-full" onClick={()=>setConfirm(true)}>{tr("Selesaikan tes","Submit section","交卷")}</button>)}
        </aside>
      </div>
    </section>
  );
}
