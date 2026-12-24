import { useEffect, useRef, useState } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { englishKey } from "../lib/practice";
import { match, words, type Exam, type Item, type Skill } from "../data/englishPaper";
import { toefl } from "../data/toefl";
import { ielts } from "../data/ielts";
import Speaking from "./Speaking";
import Ikon from "./Ikon";
import { bisa } from "./Suara";
import "./EnglishExam.css";

type Attempt = { end:number; at:number; answers:string[]; flags:number[]; heard:string[]; assisted:boolean; submitted:boolean };
type Book = Record<string,Attempt>;
type Props = { learner:string; trial:boolean; subscribe?:()=>void };
const clock = (s:number)=>Math.floor(s/60).toString().padStart(2,"0")+":"+(s%60).toString().padStart(2,"0");
const trFor = (lang:Parameters<typeof translate>[0]) => {
  const tr=translate(lang);
  return {reading:tr("Membaca","Reading","閱讀"),listening:tr("Menyimak","Listening","聽力"),
    writing:tr("Menulis","Writing","寫作"),speaking:tr("Berbicara","Speaking","口說"),sample:tr("Tes mini","Mini test","迷你測驗")};
};

function load(key:string):Book {
  try {
    const data=JSON.parse(localStorage.getItem(key) || "{}");
    return Object.fromEntries(Object.entries(data).filter(([,v])=>{
      const a=v as Attempt;
      return a && Number.isFinite(a.end) && Number.isInteger(a.at) && Array.isArray(a.answers) && Array.isArray(a.flags) && Array.isArray(a.heard);
    })) as Book;
  } catch { return {}; }
}

function summary(items: Item[], a: Attempt) {
  const scored = items.filter(q=>q.answers).length;
  const hits = items.filter((q,i)=>match(q,a.answers[i]||"")).length;
  const answered = items.filter((_,i)=>a.answers[i]?.trim()).length;
  return {scored,hits,answered};
}

const titles = { toefl: "TOEFL iBT", ielts: "IELTS Academic" };

export default function ExamCenter(props: Props) {
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const [exam, select] = useState<Exam | null>(null);
  const choose = (value: Exam | null) => {
    select(value);
    window.scrollTo({top:0});
  };
  if (exam) return <div className="mx-auto max-w-6xl px-3 sm:px-6">
    <EnglishExam {...props} exam={exam} back={()=>choose(null)} />
  </div>;
  return <main className="language-exam exam-center">
    <h1>{tr("Ujian Bahasa Inggris","English exams","英語考試")}</h1>
    <p>{tr("Coba tes mini 10 menit atau pilih satu bagian untuk berlatih.",
      "Try a 10-minute mini test or choose one skill to practise.","試做 10 分鐘迷你測驗，或選擇一個單項練習。")}</p>
    <div className="exam-choices">
      {(["toefl","ielts"] as const).map(id=>{
        const saved = Object.keys(load(englishKey(props.learner,id))).length > 0;
        return <button type="button" key={id} className={"exam-card "+id} aria-label={titles[id]} onClick={()=>choose(id)}>
          <span className="exam-art" aria-hidden="true">
            <Ikon nama={id==="toefl"?"buku":"bola"} tebal={1.6} className="h-12 w-12" />
          </span>
          <strong>{titles[id]}</strong>
          <span>{id==="toefl" ? tr("Baca teks kampus, dengarkan kuliah, dan tulis surel.",
            "Read campus notices, listen to lectures and write an email.","閱讀校園公告、聽講座、練習寫電子郵件。") :
            tr("Baca artikel, jelaskan grafik, dan berlatih wawancara.",
            "Read articles, describe charts and practise an interview.","閱讀文章、描述圖表、練習口試。")}</span>
          <span className="exam-open">{saved ? tr("Lihat progres","View progress","查看進度") : tr("Pilih tes","Choose a test","選擇測驗")} <Ikon nama="maju" tebal={2.6}/></span>
        </button>;
      })}
    </div>
  </main>;
}

function EnglishExam({exam,learner,trial,subscribe,back}: Props & {exam:Exam; back:()=>void}) {
  const {bahasa}=useBahasa();
  const tr=translate(bahasa);
  const labels=trFor(bahasa);
  const title=titles[exam];
  const sections=exam==="toefl"?toefl:ielts;
  const tasks = (skill:Skill)=>sections.find(s=>s.skill===skill)!.items;
  const sample = {minutes:10,items:[
    ...tasks("reading").slice(exam==="toefl"?30:0,exam==="toefl"?34:4),
    ...tasks("listening").slice(0,4),
    tasks("writing")[0],tasks("speaking")[0]
  ]};
  const papers = [...sections.map(s=>({...s,id:s.skill})),{...sample,id:"sample" as const}];
  const storage=englishKey(learner,exam);
  const [book,setBook]=useState(()=>load(storage));
  const [selected,setSelected]=useState<Skill|"sample"|null>(null);
  const [confirm,setConfirm]=useState<"submit"|"retake"|null>(null);
  const [now,setNow]=useState(Date.now);
  const [unsaved,setUnsaved]=useState(false);
  const top=useRef<HTMLDivElement>(null);
  const paper=papers.find(p=>p.id===selected);
  const attempt=selected ? book[selected] : undefined;
  const completed=(a:Attempt)=>a.submitted || a.end<=now;
  const done=!!attempt && completed(attempt);
  const locked = (id:string)=>trial && id!=="sample";
  const home=()=>{setSelected(null); setConfirm(null);};
  useEffect(()=>{
    const update=()=>setNow(Date.now());
    const id=window.setInterval(update,1000);
    return ()=>clearInterval(id);
  },[]);
  useEffect(()=>{
    if(selected) top.current?.scrollIntoView({block:"start"});
    return ()=>window.speechSynthesis?.cancel();
  },[selected,done]);
  function save(id:string,value:Attempt) {
    const next={...book,[id]:value};
    setBook(next);
    try { localStorage.setItem(storage,JSON.stringify(next)); setUnsaved(false); }
    catch {setUnsaved(true);}
  }
  function begin(id:NonNullable<typeof selected>,retake=false) {
    if (locked(id)) {subscribe?.();return;}
    const p=papers.find(s=>s.id===id)!;
    if(!book[id] || retake) save(id,{at:0,end:Date.now()+p.minutes*60000,answers:p.items.map(()=>""),flags:[],heard:[],assisted:false,submitted:false});
    setSelected(id);setConfirm(null);setNow(Date.now());
  }
  const warning=unsaved && <p role="alert">{tr("Penyimpanan tidak tersedia. Jangan muat ulang.","Storage unavailable. Keep this page open.","無法儲存，請勿重新載入。")}</p>;
  const caption=tr("Latihan mandiri · soal orisinal","Independent practice · original questions","自主練習 · 原創試題");
  if(!paper || !attempt || locked(paper.id)) return <section ref={top} className="language-exam">
    <button type="button" className="subtle mb-5" onClick={back}>← {tr("Semua ujian","All exams","所有考試")}</button>
    <div className="test-hero">
      <div><small>{caption}</small><h1>{title}</h1>
      <p>{exam==="toefl"?tr("Format 2026 dengan soal tetap. Tes resmi bersifat adaptif.","2026 format with a fixed question set. The official test adapts to you.","依照 2026 題型編寫的固定試卷。正式測驗會依作答調整。"):
        tr("Tiga bacaan, empat rekaman, dua tugas menulis dan wawancara tiga bagian.","Three reading passages, four listening parts, two writing tasks and a three-part interview.","三篇閱讀、四段聽力、兩項寫作與三部分口說。")}</p></div>
      <button onClick={()=>begin("sample")}>{labels.sample} · 10 min →</button>
    </div>
    {warning}
    <p className="test-guide">{tr("Kerjakan empat bagian secara berurutan atau pilih satu. Waktu terus berjalan setelah dimulai. Jawaban disimpan di perangkat ini.",
      "Take the four sections in order or practise one skill. Each timer keeps running after you leave. Answers stay on this device.",
      "依序練習四個部分，或單獨選擇一項。離開後計時繼續，答案保存在此裝置。")}</p>
    <div className="test-list">{papers.map(({id,items,minutes},i)=>{
      const a=book[id],review=a && completed(a);
      const info=a && summary(items,a);
      if(id==="sample" && !a) return null;
      return <article key={id}>
        <small>{id==="sample"?"★":"0"+(i+1)} · {minutes} min · {items.length} {tr("soal","tasks","題")}</small>
        <h2>{labels[id]}</h2>
        <p>{a ? (review ? (info.scored ? info.hits+" / "+info.scored+" "+tr("benar","correct","答對") : tr("Penilaian mandiri","Self-review","自我檢核")) :
          clock(Math.ceil((a.end-now)/1000))+" · "+info.answered+"/"+items.length) :
          [...new Set(items.map(x=>x.group.split(" · ")[0]))].slice(0,4).join(" · ")}</p>
        <button onClick={()=>begin(id)}>{locked(id)?"🔒 "+tr("Berlangganan","Subscribe","訂閱"):review?tr("Tinjau","Review","檢討"):a?tr("Lanjutkan","Resume","繼續"):tr("Mulai","Start","開始")} →</button>
      </article>;
    })}</div>
    <p className="test-guide">{tr("Skor latihan saja. Tugas menulis dan berbicara dinilai sendiri.","Practice results only. Review written and spoken responses yourself.","僅供練習，寫作和口說採自我檢核。")}</p>
  </section>;

  const {id,items}=paper;
  const a=attempt;
  const {at,answers,flags}=a;
  const item=items[at], response=answers[at] || "";
  const {answered,hits,scored}=summary(items,a);
  const following=sections[sections.findIndex(s=>s.skill===id)+1];
  const change=(updates:Partial<Attempt>)=>{
    if(!done && Date.now() < a.end) save(id,{...a,...updates});
    else setNow(Date.now());
  };
  const answer=(value:string)=>change({answers:answers.map((v,i)=>i===at?value:v)});
  const jump=(i:number)=>{
    setConfirm(null);
    if (done) setBook({...book,[id]:{...a,at:i}});
    else change({at:i});
    top.current?.scrollIntoView({block:"start"});
  };
  const submit=()=>{
    save(id,{...a,submitted:true,at:0});
    setConfirm(null);
  };
  const flag=flags.includes(at);
  const relate=items.map((q,i)=>q.audio && q.audio===item.audio?i:-1).filter(i=>i!==-1);
  const audioKey="audio-"+relate[0];
  const heard=a.heard.includes(audioKey);
  return <section ref={top} className="language-exam paper-room">
    <header className="test-bar">
      <button className="subtle" onClick={home}>← {exam.toUpperCase()}</button>
      <strong>{labels[id]} · {at+1}/{items.length}</strong>
      <b>{done ? tr("Selesai","Finished","已完成") : clock(Math.max(0,Math.ceil((a.end-now)/1000)))}</b>
    </header>
    {warning}
    <progress value={answered} max={items.length} />
    {done && <div className="test-results">
      <h2>{scored>0 ? hits+" / "+scored+" "+tr("benar","correct","答對") : tr("Penilaian mandiri","Self-review","自我檢核")}</h2>
      <p>{answered}/{items.length} {tr("dijawab","answered","已作答")} · {a.assisted && tr("Dengan bantuan · ","Assisted · ","使用輔助 · ")}
        {tr("Hasil latihan, bukan skor resmi.","Practice only. No official score.","練習結果，非正式成績。")}</p>
      {scored<items.length && <p>{tr("Respons bebas tidak masuk skor otomatis.","Open responses are excluded from the automatic score.","開放式回答不計入自動評分。")}</p>}
      <div className="test-row">
        <button className="subtle" onClick={()=>setConfirm("retake")}>{tr("Ulangi","Retake","重測")}</button>
        {id!=="sample" && following && <button onClick={()=>begin(following.skill)}>{labels[following.skill]} →</button>}
      </div>
    </div>}
    {confirm && (confirm==="retake" || !done) && <div className="test-confirm" role="alert">
      <b>{confirm==="retake"?tr("Ganti hasil sebelumnya?","Replace the previous attempt?","取代上次作答紀錄？"):
        tr("Kirim jawaban? Belum dijawab: ","Submit this section? Unanswered: ","確定交卷？尚未作答：")+(items.length-answered)}</b>
      <div className="test-row">
        <button className="subtle" onClick={()=>setConfirm(null)}>{tr("Batal","Cancel","取消")}</button>
        <button onClick={()=>confirm==="retake"?begin(id,true):submit()}>{tr("Ya","Confirm","確認")}</button>
      </div>
    </div>}
    <div className="paper-layout">
      <main lang="en">
        <small>{item.group}</small>
        {item.passage && <div className="test-passage" key={item.group} tabIndex={0}>{item.passage}</div>}
        {item.chart && <table>{item.chart.map((row,r)=><tbody key={r}><tr>{row.map((cell,i)=>r===0||!i?<th key={i}>{cell}</th>:<td key={i}>{cell}</td>)}</tr></tbody>)}</table>}
        {item.audio && <AudioPrompt key={audioKey+done} item={item} first={relate[0]+1} last={relate[relate.length-1]+1} done={done}
          onPlay={()=>change({heard:heard?a.heard:[...a.heard,audioKey],assisted:a.assisted||heard})}
          onHelp={()=>change({assisted:true})} heard={heard} />}
        <h2>{at+1}. {item.prompt}</h2>
        {item.options ? <div className="test-options">{item.options.map((option,i)=>
          <button key={option} disabled={done} aria-pressed={response===option} className={done && match(item,option)?"keyed":""}
            onClick={()=>answer(option)}><b>{String.fromCharCode(65+i)}</b>{option}</button>)}</div> :
         item.pieces ? <Sentence item={item} value={response} change={answer} done={done}/> :
         item.seconds ? !done && <div key={at}>
           <Speaking oral line="" limit={item.seconds} onRecorded={()=>answer("Spoken")}/>
           <button className="subtle" aria-pressed={!!response} onClick={()=>answer(response?"":"Spoken")}>{response?"✓ Answered":"Mark spoken answer"}</button>
         </div> :
         item.answers ? <input key={at} aria-label="Answer" maxLength={180} autoComplete="off" spellCheck={false} placeholder="Your answer" disabled={done}
          value={response} onChange={e=>answer(e.target.value)}/> :
          <><textarea key={at} aria-label="Written response" spellCheck={false} maxLength={14000} placeholder="Write your response here…" readOnly={done}
            value={response} onChange={e=>answer(e.target.value)}/>
            <p>{words(response)} words {item.minWords ? " · Target "+item.minWords+"+" : ""}</p></>}
        {done && <div className={"test-review "+(item.answers && !match(item,response)?"missed":"")}>
          {item.answers ? <><b>{match(item,response)?"✓ Correct":response?"Check your answer":"Unanswered"}</b><p>Answer: {item.answers[0]}</p></>:
            <><b>Self-review</b><p>{item.tip}</p></>}
        </div>}
        <div className="test-row navigation">
          <button className="subtle" disabled={!at} onClick={()=>jump(at-1)}>← {tr("Kembali","Previous","上一題")}</button>
          {!done && <button className="subtle" aria-pressed={flag} onClick={()=>change({flags:flag?flags.filter(n=>n!==at):[...flags,at]})}>⚑ {tr("Tandai","Flag","標記")}</button>}
          {at+1<items.length ? <button onClick={()=>jump(at+1)}>{tr("Lanjut","Next","下一題")} →</button>:
            done ? <button onClick={home}>{tr("Tutup","Close","關閉")}</button> :
            <button onClick={()=>{setConfirm("submit");top.current?.scrollIntoView()}}>{tr("Kirim","Submit","交卷")}</button>}
        </div>
      </main>
      <aside>
        <b>{answered}/{items.length} {tr("dijawab","answered","已作答")}</b>
        {a.assisted && <small> · {tr("Dengan bantuan","Assisted","使用輔助")}</small>}
        <div className="sheet-grid">{items.map((q,i)=>
          <button key={i} aria-current={at===i?"step":undefined} className={done && q.answers ?
            match(q,answers[i])?"right":"wrong":answers[i]?.trim()?"filled":""} onClick={()=>jump(i)}>
            {flags.includes(i)?"⚑":""}{i+1}</button>)}</div>
        {!done && <button onClick={()=>{setConfirm("submit");top.current?.scrollIntoView();}}>{tr("Kirim bagian","Submit section","交卷")}</button>}
      </aside>
    </div>
  </section>;
}

function Sentence({item,value,change,done}:{item:Item;value:string;change:(v:string)=>void;done:boolean}) {
  const pieces=item.pieces!;
  return <>
    <p>Tap the phrases in order to build a reply.</p>
    <div className="sentence-built">{value || "…"}</div>
    <div className="test-row">{pieces.map(piece=><button className="subtle" key={piece}
      disabled={done || value.includes(piece)} onClick={()=>change((value+" "+piece).trim())}>{piece}</button>)}
      {!done && <button disabled={!value} onClick={()=>change("")}>Clear</button>}</div>
  </>;
}

function AudioPrompt({item,first,last,done,heard,onPlay,onHelp}: {
  item:Item;first:number;last:number;done:boolean;heard:boolean;onPlay:()=>void;onHelp:()=>void;
}) {
  const [show,setShow]=useState(false);
  const [playing,setPlaying]=useState(false);
  const [error,setError]=useState(false);
  const run=useRef(0);
  useEffect(()=>()=>{run.current++;window.speechSynthesis?.cancel();},[]);
  function toggle() {
    const ss=window.speechSynthesis;
    const session=++run.current;
    ss.cancel();
    if(playing){setPlaying(false);return;}
    onPlay();
    setPlaying(true);
    setError(false);
    const voices=ss.getVoices().filter(v=>/^en[-_]/i.test(v.lang));
    // Short utterances avoid browser cutoffs. Keep each speaker through a turn.
    const lines=item.audio!.split("\n").flatMap((line,speaker)=>
      line.split(/(?<=[.?!])\s+/).map(text=>({text,speaker})));
    function say(i:number) {
      if(session!==run.current) return;
      if(i>=lines.length){setPlaying(false);return;}
      const u=new SpeechSynthesisUtterance(lines[i].text);
      const v=voices[lines[i].speaker%2] ?? voices[0];
      if(v) u.voice=v;
      u.lang=v?.lang ?? "en-US";
      u.rate=.97;
      u.onend=()=>say(i+1);
      u.onerror=e=>{
        if(session!==run.current) return;
        setPlaying(false);
        if(!["interrupted","canceled"].includes(e.error)) setError(true);
      };
      ss.speak(u);
    }
    say(0);
  }
  return <div className="test-audio">
    {last>first && <p>Listen for questions {first}–{last}. You can move between these questions while the audio plays.</p>}
    <div className="test-row">
      {bisa && <button onClick={toggle}>{playing?"■ Stop":heard?"↻ Replay":"▶ Listen"}</button>}
      {!done && <button className="subtle" onClick={()=>{if(!show)onHelp();setShow(!show)}}>{show?"Hide transcript":"Transcript"}</button>}
    </div>
    {(!bisa || error) && <p>Audio unavailable. Use the transcript to continue.</p>}
    {!done && <small>Replay or transcript use marks this attempt as assisted.</small>}
    {(done || show) && <p className="test-passage">{item.audio}</p>}
  </div>;
}
