import { EnglishVisual } from "./ExamVisual";
import { SoundButton } from "./SoundPanel";
import { useEffect, useRef, useState } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { englishKey, englishSelectionKey } from "../lib/practice";
import { reportStorageFailure } from "../lib/storageHealth";
import { match, words, type Exam, type Item, type Skill } from "../data/englishPaper";
import { englishTests, testSections, attemptId } from "../data/englishTests";
import Speaking from "./Speaking";
import Ikon from "./Ikon";
import SoundCheck from "./SoundCheck";
import { AudioPrompt, Sentence } from "./ExamParts";
import EnglishSets from "./EnglishSets";
import "./EnglishExam.css";
import { PaperPicker, usePaperIndex } from "./PaperPicker";
import { ModeSwitch } from "./TopicSets";

type Attempt = { end:number; at:number; answers:string[]; flags:number[]; heard:string[]; assisted:boolean; readingMode?:boolean; submitted:boolean };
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
  const speaking = items.filter(q=>q.seconds).length;
  const practised = items.filter((q,i)=>q.seconds && a.answers[i]?.trim()).length;
  return {scored,hits,answered,speaking,practised};
}

const titles = { toefl: "TOEFL iBT", ielts: "IELTS Academic" };

export type ExamSection = { exam: Exam; id: Skill | "sample" };
const examIds = ["toefl", "ielts"] as const;
const skillIcons = {reading:"buku", listening:"headphones", writing:"pencil", speaking:"microphone", sample:"jam"} as const;

export default function ExamCenter({active,onSelect,...props}: Props & {
  active: ExamSection | null; onSelect: (selection: ExamSection | null) => void;
}) {
  const { bahasa, t } = useBahasa();
  const tr = translate(bahasa);
  const [tab,setTab] = useState<Exam>("toefl");
  const [small,setSmall] = useState(true);
  function choose(next:ExamSection | null) {
    if (next) setTab(next.exam);
    onSelect(next);
    window.scrollTo({top:0});
  }
  return <div className={active ? "exam-room-shell" : "language-exam exam-center"+(small?" small-sets":"")}>
    {!active && <header className="exam-intro">
      <SoundButton className="exam-sound"/>
      <h1>{tr("Ujian Bahasa Inggris","English exams","英語考試")}</h1>
      <p>{tr("Pilih latihan pendek per topik, santai tanpa batas waktu. Atau langsung coba tes lengkapnya!",
        "Try a small set on one topic with no timer, or take a full test.",
        "選一個主題做小題組，不計時；也可以挑戰完整試卷。")}</p>
      <div className="exam-switch" role="group" aria-label={t.menuUjian}>
        {examIds.map(id=><button type="button" key={id} className={id} aria-pressed={tab===id}
          aria-controls={"exam-"+id} onClick={()=>setTab(id)}>{titles[id]}</button>)}
      </div>
      <ModeSwitch small={small} change={setSmall}/>
    </header>}
    {!active && small ? <EnglishSets key={tab+props.learner} exam={tab} {...props}/> :
    <div className={active ? "active-exam" : "exam-choices"} data-tab={tab}>
      {examIds.map(id => !active || active.exam===id ?
        <EnglishExam key={props.learner+":"+id} {...props} exam={id} selected={active?.id ?? null} choose={choose} /> : null)}
    </div>}
    {!active && <p className="exam-note">{tr(
      "Soal latihan orisinal. Jawaban disimpan di perangkat ini. Nilai sendiri jawaban tulisan dan rekamanmu.",
      "Original practice questions. Answers stay on this device. Review your own writing and speaking responses.",
      "原創練習題，答案保存在此裝置。寫作和口說請自行檢核。")}</p>}
  </div>;
}

function EnglishExam({exam,learner,trial,subscribe,selected,choose}: Props & {
  exam:Exam; selected: ExamSection["id"] | null; choose:(selection:ExamSection | null)=>void;
}) {
  const {bahasa}=useBahasa();
  const tr=translate(bahasa);
  const labels=trFor(bahasa);
  const title=titles[exam];
  const tests=englishTests[exam];
  const selectionKey=englishSelectionKey(learner,exam);
  const [testIndex,chooseTest]=usePaperIndex(selectionKey,tests.length);
  const testLabel=(index:number)=>tr("Tes ","Test ","試卷 ")+(index+1);
  const sections=tests[testIndex];
  const papers=testSections(exam,testIndex);
  const keyFor=(id:string)=>attemptId(testIndex,id);
  const storage=englishKey(learner,exam);
  const [book,setBook]=useState(()=>load(storage));
  const [confirm,setConfirm]=useState<"submit"|"retake"|null>(null);
  const [now,setNow]=useState(Date.now);
  const [unsaved,setUnsaved]=useState(false);
  const top=useRef<HTMLDivElement>(null);
  const paper=papers.find(p=>p.id===selected);
  const attempt=selected ? book[keyFor(selected)] : undefined;
  const completed=(a:Attempt)=>a.submitted || a.end<=now;
  const running=Object.values(book).some(a=>!completed(a));
  const done=!!attempt && completed(attempt);
  const locked = (id:string)=>trial && id!=="sample";
  const home=()=>{choose(null); setConfirm(null);};
  useEffect(()=>{
    if (!running) return;
    const update=()=>setNow(Date.now());
    const id=window.setInterval(update,1000);
    return ()=>clearInterval(id);
  },[running]);
  useEffect(()=>{
    if(done) top.current?.scrollIntoView({block:"start"});
    return ()=>window.speechSynthesis?.cancel();
  },[selected,done]);
  function save(id:string,value:Attempt) {
    const next={...book,[keyFor(id)]:value};
    setBook(next);
    try { localStorage.setItem(storage,JSON.stringify(next)); setUnsaved(false); }
    catch {setUnsaved(true);reportStorageFailure();}
  }
  const [pending,setPending]=useState<{id:NonNullable<typeof selected>;retake:boolean}>();
  function begin(id:NonNullable<typeof selected>,retake=false,readingMode?:boolean) {
    if (locked(id)) {subscribe?.();return;}
    const p=papers.find(s=>s.id===id)!;
    if ((!book[keyFor(id)] || retake) && readingMode===undefined && p.items.some(q=>q.audio)) {
      setConfirm(null); setPending({id,retake}); return;
    }
    setPending(undefined);
    if(!book[keyFor(id)] || retake) save(id,{at:0,end:Date.now()+p.minutes*60000,answers:p.items.map(()=>""),flags:[],heard:[],assisted:!!readingMode,readingMode,submitted:false});
    choose({exam,id});setConfirm(null);setNow(Date.now());
  }
  const warning=unsaved && <p role="alert">{tr("Jawabanmu belum bisa disimpan. Halamannya jangan dimuat ulang dulu, ya.","Storage unavailable. Keep this page open.","無法儲存，請勿重新載入。")}</p>;
  if(pending) return <SoundCheck start={mode=>begin(pending.id,pending.retake,mode)} cancel={()=>setPending(undefined)}/>;
  if(!paper || !attempt || locked(paper.id)) {
    const sectionRow = ({id,items,minutes}: typeof papers[number]) => {
      const a=book[keyFor(id)];
      const review=a && completed(a);
      const info=a && summary(items,a);
      const isMini=id==="sample";
      const restricted=locked(id);
      const action=restricted ? tr("Berlangganan","Subscribe","訂閱") :
        review ? tr("Tinjau","Review","檢討") : a ? tr("Lanjutkan","Resume","繼續") : tr("Mulai","Start","開始");
      const detail=info && !restricted ? review ?
        (info.scored ? info.hits+" / "+info.scored+" "+tr("benar","correct","答對") : tr("Penilaian mandiri","Self-review","自我檢核")) :
        clock(Math.ceil((a.end-now)/1000))+" · "+info.answered+"/"+items.length+" "+tr("dijawab","answered","已作答") :
        minutes+" "+tr("mnt","min","分鐘")+" · "+items.length+" "+tr("soal","tasks","題");
      return <button key={id} type="button" className={isMini?"exam-mini":"exam-skill"} data-section={id}
        onClick={()=>begin(id)} aria-label={title+" · "+testLabel(testIndex)+" · "+labels[id]+" · "+action} aria-describedby={exam+"-"+id}>
        <span className="skill-symbol"><Ikon nama={skillIcons[id]} tebal={1.9}/></span>
        <span className="skill-summary">
          <strong>{labels[id]}{isMini && trial && !a && <em>{tr("Gratis","Free","免費")}</em>}</strong>
          <span id={exam+"-"+id}>{detail}</span>
        </span>
        <span className="exam-action">{!restricted && action}<Ikon nama={restricted?"kunci":"maju"} tebal={2.2}/></span>
      </button>;
    };
    return <section id={"exam-"+exam} className={"exam-card "+exam} aria-labelledby={exam+"-title"}>
      <div className="exam-heading">
        <div>
          <h2 id={exam+"-title"}>{title}</h2>
          <span>{tr("4 bagian","4 sections","4 個單項")} · {sections.reduce((sum,s)=>sum+s.minutes,0)} {tr("menit","min","分鐘")}</span>
        </div>
        <Ikon nama={exam==="toefl"?"buku":"bola"} className="exam-art" tebal={1.6}/>
      </div>
      <PaperPicker title={title} index={testIndex} count={tests.length} select={chooseTest} />
      {warning}
      {sectionRow(papers[papers.length-1])}
      <div className="exam-section-label">
        <h3>{tr("Bagian ujian","Exam sections","考試單項")}</h3>
        {trial && <span>{tr("Khusus pelanggan","Subscribers","訂閱限定")}</span>}
      </div>
      <div className="exam-skills">{papers.filter(p=>p.id!=="sample").map(sectionRow)}</div>
      <p className="exam-format">{exam==="toefl" ?
        tr("Latihan tetap sesuai format 2026. Tes resmi bersifat adaptif.","Fixed 2026 practice set. The official test adapts to you.","依照 2026 題型編寫的固定試卷。正式測驗會依作答調整。") :
        tr("Tiga bacaan, empat bagian menyimak, dua tugas menulis dan wawancara.","Three passages, four listening parts, two writing tasks and an interview.","三篇閱讀、四段聽力、兩項寫作與口試。")}</p>
    </section>;
  }
  const {id,items}=paper;
  const a=attempt;
  const {at,answers,flags}=a;
  const item=items[at], response=answers[at] || "";
  const {answered,hits,scored,speaking,practised}=summary(items,a);
  const following=sections[sections.findIndex(s=>s.skill===id)+1];
  const change=(updates:Partial<Attempt>)=>{
    if(!done && Date.now() < a.end) save(id,{...a,...updates});
    else setNow(Date.now());
  };
  const answer=(value:string)=>change({answers:answers.map((v,i)=>i===at?value:v)});
  const jump=(i:number)=>{
    setConfirm(null);
    if (done) setBook({...book,[keyFor(id)]:{...a,at:i}});
    else change({at:i});
    top.current?.scrollIntoView({block:"start"});
  };
  const submit=()=>{
    save(id,{...a,submitted:true,at:0});
    setConfirm(null);
  };
  function speakingReview() {
    if (response==="Recorded") return tr("Sudah berlatih · direkam","Practised · recorded","已練習 · 曾錄音");
    if (response==="Self-reported") return tr("Sudah berlatih · ditandai sendiri","Practised · self-reported","已練習 · 自行標記");
    // Older attempts did not distinguish recordings from self-report.
    return response ? tr("Sudah berlatih","Practised","已練習") : tr("Dilewati","Skipped","已跳過");
  }
  const flag=flags.includes(at);
  const relate=items.map((q,i)=>q.audio && q.audio===item.audio?i:-1).filter(i=>i!==-1);
  const audioKey="audio-"+relate[0];
  const heard=a.heard.includes(audioKey);
  return <section ref={top} className="language-exam paper-room">
    <header className="test-bar">
      <button className="subtle" onClick={home}>← {tr("Ujian","Exams","考試")}</button>
      <strong>{exam.toUpperCase()} · {testLabel(testIndex)} · {labels[id]} · {at+1}/{items.length}</strong>
      <b>{done ? tr("Selesai","Finished","已完成") : clock(Math.max(0,Math.ceil((a.end-now)/1000)))}</b>
    </header>
    {warning}
    <progress value={answered} max={items.length} />
    {done && <div className="test-results">
      <h2>{scored>0 ? hits+" / "+scored+" "+tr("benar","correct","答對") : tr("Penilaian mandiri","Self-review","自我檢核")}</h2>
      <p>{answered}/{items.length} {tr("dijawab","answered","已作答")} · {a.assisted && tr("Dengan bantuan · ","Assisted · ","使用輔助 · ")}
        {tr("Hasil latihan, bukan skor resmi.","Practice only. No official score.","練習結果，非正式成績。")}</p>
      {speaking>0 && <p>{labels.speaking} · {practised}/{speaking} {tr("dilatih","practised","已練習")} · {speaking-practised} {tr("dilewati","skipped","已跳過")} · {tr("Tanpa nilai","Ungraded","不計分")}</p>}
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
        {item.audio && <AudioPrompt readingMode={a.readingMode} key={audioKey+done} item={item} first={relate[0]+1} last={relate[relate.length-1]+1} done={done}
          onPlay={()=>change({heard:heard?a.heard:[...a.heard,audioKey],assisted:a.assisted||heard})}
          onHelp={()=>change({assisted:true})} heard={heard} />}
        <h2>{at+1}. {item.prompt}</h2>
        <EnglishVisual item={item} listening={!!item.audio}/>
        {item.options ? <div className="test-options">{item.options.map((option,i)=>
          <button key={option} disabled={done} aria-pressed={response===option} className={done && match(item,option)?"keyed":""}
            onClick={()=>answer(option)}><b>{String.fromCharCode(65+i)}</b>{option}</button>)}</div> :
         item.pieces ? <Sentence item={item} value={response} change={answer} done={done}/> :
         item.seconds ? !done && <div key={at}>
           <Speaking oral line="" limit={item.seconds} onRecorded={()=>answer("Recorded")}/>
           <button type="button" className="subtle" aria-pressed={!!response} onClick={()=>answer(response?"":"Self-reported")}>
             {response ? "✓ "+tr("Sudah berlatih","Practised","已練習") : tr("Saya sudah mengucapkannya","I spoke aloud","我已說出答案")}
           </button>
         </div> :
         item.answers ? <input key={at} aria-label="Answer" maxLength={180} autoComplete="off" spellCheck={false} placeholder="Your answer" disabled={done}
          value={response} onChange={e=>answer(e.target.value)}/> :
          <><textarea key={at} aria-label="Written response" spellCheck={false} maxLength={14000} placeholder="Write your response here…" readOnly={done}
            value={response} onChange={e=>answer(e.target.value)}/>
            <p>{words(response)} words {item.minWords ? " · Target "+item.minWords+"+" : ""}</p></>}
        {done && <div className={"test-review "+(item.answers && !match(item,response)?"missed":"")}>
          {item.answers ? <><b>{match(item,response)?"✓ Correct":response?"Check your answer":"Unanswered"}</b><p>Answer: {item.answers[0]}</p></>:
            <><b>{item.seconds ? speakingReview() : "Self-review"}</b><p>{item.tip}</p></>}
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
