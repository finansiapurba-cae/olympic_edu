import { useReadingPreference } from "./ReadingPreference";
import { loadScreen } from "./Recovery";
import { Pinyin, PinyinSwitch } from "./Pinyin";
import WordSentence, { WordHint } from "./WordSentence";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useBahasa } from "../i18n";
import { genres, series, storyFrame, storyAudioCues, type Genre, type Story, type Triple, type StoryQuestion } from "../data/stories";
import { englishStories } from "../data/englishStories";
import { chineseStories } from "../data/chineseStories";
import { acak } from "../lib/util";
import { Pictograms } from "./Picture";
import Speaking from "./Speaking";
import { useStoryAudio } from "./useStoryAudio";
import { useDeviceStoryAudio } from "./useDeviceStoryAudio";
import { answerSound } from "./AnswerSound";
import MandarinVoice from "./MandarinVoice";
import "./Mandarin.css";
import "./StoryReader.css";

const Tocfl=loadScreen(()=>import("./Tocfl"));

export type ModeMandarin = "stories" | "tocfl";
type Props = {
  mode: ModeMandarin;
  english?: boolean;
  storageKey: string;
  completed: Record<string, number>;
  finish: (id: string) => void;
  /** Library previews differ by language. Full exams require a subscription. */
  trial?: boolean;
  onLangganan?: () => void;
};

function useText() {
  const { bahasa } = useBahasa();
  return (...labels: Triple) => labels[bahasa === "id" ? 0 : bahasa === "en" ? 1 : 2];
}

const mandarinPreview = new Set(["blue-umbrella", "tall-flower", "pond-moon"]);

export default function KelasMandarin({mode,storageKey,completed,finish,trial,onLangganan,english=false}: Props) {
  const tr = useText();
  const stories = english ? englishStories : chineseStories;
  const [index, setIndex] = useState<number | null>(null);
  const [genre, setGenre] = useState<Genre | "all" | "series">("all");
  const {shown: pinyin, toggle: togglePinyin} = useReadingPreference();
  const lastCover = useRef<string | null>(null);
  const heading = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if (index !== null) {
      heading.current?.scrollIntoView({block:"nearest"});
      if (window.innerWidth < 640) heading.current?.scrollIntoView({block:"start"});
    } else if (lastCover.current !== null) {
      const button = document.getElementById(lastCover.current);
      button?.focus({preventScroll:true});
      button?.scrollIntoView({block:"center"});
      lastCover.current = null;
    }
  },[index]);
  const subscribe = tr("BERLANGGANAN","SUBSCRIBE","訂閱");
  if (mode === "tocfl") return <Tocfl storageKey={storageKey} trial={trial} onLangganan={onLangganan} />;
  const coverId = (i: number) => "story-" + stories[i].id;
  const title = tr("Perpustakaan cerita","Story library","故事書房");
  const back = () => {
    if (index !== null) lastCover.current = coverId(index);
    setIndex(null);
  };
  const lockedAt = (i: number) => !!trial && (english ? i !== 0 : !mandarinPreview.has(stories[i].id));
  const trilogy = series.find(collection=>stories.some(book=>book.id===collection.books[0]))!;
  const order = genre === "series" ? trilogy.books.map(id=>stories.findIndex(book=>book.id===id)) : stories.map((_,i)=>i);
  const chapter = index === null ? -1 : trilogy.books.indexOf(stories[index].id);
  const following = chapter < 0 ? -1 : stories.findIndex(book=>book.id===trilogy.books[chapter+1]);
  const count = stories.filter(item => completed[mode + item.id]).length;
  return (
    <section className="mandarin">
      <div className="library-heading" ref={heading}>
        <h1>{title}</h1>
        {index === null && <div className="tools">
          <small>{count} / {stories.length} {tr("selesai","completed","已完成")}</small>
          {!english && <PinyinSwitch active={pinyin} toggle={togglePinyin} />}
          {!english && <MandarinVoice />}
        </div>}
        {index !== null && <button onClick={back} className="soft">← {tr("Kembali","Back","返回")}</button>}
      </div>
      {index === null && (
        <div className="movie-filters" role="group" aria-label={tr("Jenis cerita","Story genres","故事類型")}>
          <button aria-pressed={genre==="all"} onClick={()=>setGenre("all")}>{tr("Semua","All","全部")}</button>
          <button className="series-filter" aria-pressed={genre==="series"} onClick={()=>setGenre("series")}>
            {tr("Seri", "Series", "系列")} · {tr(...trilogy.title)}
          </button>
          {Array.from(new Set(stories.map(book => book.genre))).map(key => (
            <button key={key} aria-pressed={genre===key} onClick={()=>setGenre(key)}>{tr(...genres[key])}</button>
          ))}
        </div>
      )}
      {index === null ? (
        <div className="shelf">
          {order.map(i => {
            const entry = stories[i];
            if (genre !== "all" && genre !== "series" && entry.genre !== genre) return null;
            const episode = trilogy.books.indexOf(entry.id);
            const locked = lockedAt(i);
            const label = tr(...entry.title);
            return (
            <button className={locked ? "cover locked" : "cover"} key={entry.id} id={coverId(i)} onClick={() => locked ? onLangganan?.() : setIndex(i)}
              aria-label={locked ? label + " · " + subscribe : undefined}>
              <Art story={entry} english={english} />
              <span className="book-info">
                <small>{locked && "🔒 "}{tr(...genres[entry.genre]) + " · " + entry.level}
                  {completed[mode+entry.id] && " ✓"}
                </small>
                {episode >= 0 && <span className="series-index">{tr(...trilogy.title)} · {episode+1}/3</span>}
                <strong>{!english && label === entry.title[2] ? <Pinyin text={label} show={pinyin} /> : label}</strong>
                {english ? label !== entry.title[1] && <span lang="en">{entry.title[1]}</span> :
                  label !== entry.title[2] && <Pinyin text={entry.title[2]} show={pinyin} />}
              </span>
            </button>
            );
          })}
        </div>
      ) : <Reader key={stories[index].id} english={english} story={stories[index]} onFinish={() => finish(mode+stories[index].id)}
          pinyin={pinyin} toggle={togglePinyin}
          seriesTitle={chapter<0 ? undefined : tr(...trilogy.title)+" · "+(chapter+1)+"/3"}
          nextBook={following<0 ? undefined : {
            title:tr(...stories[following].title), locked:lockedAt(following),
            open:()=>{if(lockedAt(following)) return onLangganan?.(); setGenre("series"); setIndex(following);},
          }} />}
    </section>
  );
}

const illustrations = import.meta.glob<string>("../assets/stories/*.webp", {eager:true, import:"default"});
const previews = import.meta.glob<string>("../assets/story-previews/*.webp", {eager:true, import:"default"});

function Art({story, english, page}: {story: Story; english: boolean; page?: number}) {
  const {art} = story;
  if (page === undefined && "cover" in art) {
    return <span aria-hidden="true" className="cover-art original-cover" style={{backgroundPosition: (art.cover%2)*100+"% "+Math.floor(art.cover/2)*100+"%"}} />;
  }
  const { sheet, size, tile, detail } = storyFrame(story, english, page ?? 0);
  const position = {
    width:size*102+"%", left:-1-(tile%size)*102+"%", top:-1-Math.floor(tile/size)*102+"%",
    transformOrigin: ((tile%size)+.5)/size*100+"% "+(Math.floor(tile/size)+.5)/size*100+"%",
  };
  return (
    <span className={"cover-art"+(detail?" detail-art":"")} aria-hidden="true">
      <img alt="" loading={page === undefined ? "lazy" : "eager"} src={previews["../assets/story-previews/"+sheet+".webp"]} style={position} />
      {/* Keep the cached preview visible until the entire detail sheet has arrived. */}
      {page !== undefined && <img key={sheet} className="reader-detail" alt="" decoding="async"
        src={illustrations["../assets/stories/"+sheet+".webp"]} style={position}
        onLoad={event => event.currentTarget.classList.add("loaded")} />}
      {detail && <span className="story-detail"><Pictograms text={detail}/></span>}
    </span>
  );
}

type ReaderProps = {
  english:boolean; onFinish:()=>void; story: Story; pinyin: boolean; toggle: () => void;
  seriesTitle?:string; nextBook?:{title:string; locked:boolean; open:()=>void};
};
function Reader({story,onFinish,english,pinyin,toggle,seriesTitle,nextBook}:ReaderProps) {
  const tr = useText();
  const {bahasa}=useBahasa();
  const [page, setPage] = useState(0);
  const [independent, setIndependent] = useState(false);
  const track = useMemo(() => english ? storyAudioCues(story) : undefined, [english, story]);
  // Automatic turns carry read-along across changes of narrator. Manual
  // navigation normally returns to playing a single sentence.
  const [continuous, setContinuous] = useState(false);
  const advance = useCallback((next:number) => { setContinuous(true); setPage(next); }, []);
  const recorded = useStoryAudio(independent ? undefined : track, page, advance, continuous);
  const device = useDeviceStoryAudio(!independent && (!recorded || recorded.failed), story, english, page, advance, continuous);
  const extraPage = track?.pages[page] === null;
  const narration = device ?? recorded;
  const [meaning, setMeaning] = useState(false);
  const [picked, setPicked] = useState("");
  const [peek, setPeek] = useState(false);
  const [assisted,setAssisted] = useState<number[]>([]);
  const reader = useRef<HTMLElement>(null);
  const line = story.lines[page];
  const questionIndex = page - story.lines.length;
  const question = story.quiz[questionIndex];
  const done = !line && !question;
  const correct = question && picked === question[1][question[2]];
  const clue = question?.[3];
  const reveal = clue && (picked || peek);
  const shown = reveal ? clue.page - 1 : page;
  const showHint = () => {
    setPeek(true);
    setAssisted(old => old.includes(page) ? old : [...old,page]);
  };
  const turn = (n:number) => {
    narration?.stop();
    window.speechSynthesis?.cancel();
    if (n === story.lines.length + story.quiz.length) onFinish();
    if (done && n === 0) setAssisted([]);
    if (question && n < page && !correct) showHint();
    // Without speech synthesis, let the reader finish the close-up at
    // their own pace. Next resumes the original recording at its next cue.
    setContinuous(continuous && extraPage && !narration && !independent && n === page + 1);
    setPage(n);
    setPicked("");
    setPeek(false);
  };
  useEffect(()=>{
    if (page && reader.current && reader.current.getBoundingClientRect().top < -24) {
      reader.current.scrollIntoView({block:"start"});
    }
  },[page]);
  const label = (n:number)=>tr("Halaman "+n,"Page "+n,"第 "+n+" 頁");
  const target = english ? 1 : 2;
  const quiet = !narration || independent;
  return (
    <article className={"reader"+(question?" story-quiz":"")} ref={reader}>
      <div className="story-picture">
        <Art story={story} english={english} page={shown} />
        {question && <div className="story-path" aria-hidden="true">
          {story.lines.map((_,i) => <span key={i} className={reveal && i+1===clue.page ? "evidence" : !reveal && i+1===clue.look ? "here" : ""}>
            {i+1}
          </span>)}
        </div>}
      </div>
      <div className="page-text">
        <small>{tr(...story.title)} · {line ? (page+1)+"/"+story.lines.length :
          question ? tr("Soal","Question","題目")+" "+(questionIndex+1)+"/"+story.quiz.length : "✓"}</small>
        {seriesTitle && !question && <span className="series-index">{seriesTitle}</span>}
        {line ? (
          <Speaking key={page} line={line[target]} english={english} narration={narration} quiet={quiet}
            retryRecording={device && recorded?.failed ? () => { device.stop(); recorded.retry(); } : undefined}
            renderLine={controls => <>
              <h2><WordSentence {...controls} english={english} text={line[target]} show={!english && pinyin} /></h2>
              {page === 0 && <WordHint />}
              {meaning && <p>{english ? tr(line[0],line[0],line[2]):tr(line[0],line[1],line[1])}</p>}
            </>}>
            {!english && <PinyinSwitch active={pinyin} toggle={toggle} />}
            {(!english || bahasa!=="en") && <button className="soft" aria-pressed={meaning} onClick={()=>setMeaning(!meaning)}>{tr("Terjemahan","Translation",english?"中文翻譯":"英文翻譯")}</button>}
            {extraPage && device && !device.failed && <small>{tr("Halaman tambahan · Suara perangkat", "Extra page · Device voice", "加頁 · 裝置語音")}</small>}
            {!narration && !independent && extraPage && <p role="status">{tr("Baca halaman ini sendiri. Tekan Lanjut untuk mendengarkan rekaman lagi.", "Read this page on your own. Tap Next to hear the recording again.", "請自己讀這一頁，按下一頁繼續聽錄音。")}</p>}
            {!narration && !independent && !extraPage && <p role="status">{tr("Suara tidak tersedia di perangkat ini. Kamu bisa membaca sendiri.", "Narration is unavailable on this device. You can read on your own.", "此裝置無法朗讀，你可以自己閱讀。")}</p>}
            {(narration?.failed || independent) && <button type="button" className="soft" onClick={()=>{
              narration?.stop(); setContinuous(false); setIndependent(!independent);
            }}>{independent ? tr("Aktifkan narasi","Enable narration","開啟朗讀") : tr("Baca sendiri","Read on my own","自己閱讀")}</button>}
          </Speaking>
        ) : question ? (
          <>
            <div className="story-skill">{clue.skill === "sequence" ? tr("Urutkan kejadian","Put events in order","排出先後順序")
              : clue.skill === "inference" ? tr("Hubungkan petunjuk","Connect the clues","找線索，想一想")
              : tr("Ingat detailnya","Remember the details","回想細節")}</div>
            <h2><WordSentence key={page} english={english} text={question[0]} show={!english && pinyin} /></h2>
            {!english && <PinyinSwitch active={pinyin} toggle={toggle} />}
            <Choices key={page} english={english} pinyin={pinyin} question={question} picked={picked} choose={value=>{
              setPicked(value);
              if (value !== question[1][question[2]]) showHint();
            }}/>
            {!reveal ? <button type="button" className="story-clue" onClick={showHint}>
                {tr("Lihat petunjuk", "Show a clue", "看看線索")} · {label(clue.page)}
              </button> :
              <div role="status" className={"story-evidence"+(correct?" solved":"")}>
                <strong>{correct ? tr("Tepat!","Correct!","答對了！") : picked ? tr("Baca lagi dan coba sekali lagi.","Read this line and try again.","讀讀這一句，再試一次。") : tr("Petunjuk","Clue","線索")} · {label(clue.page)}</strong>
                <div><WordSentence key={clue.page} english={english} text={story.lines[clue.page-1][target]} show={!english && pinyin}/></div>
                {correct && clue.why && <p>{tr(...clue.why)}</p>}
              </div>}
          </>
        ) : <>
          <h2>🌸 {tr("Cerita selesai!","Story complete!","讀完了！")}</h2>
          <p>{story.quiz.length - assisted.length}/{story.quiz.length} {tr("dijawab tanpa petunjuk", "answered without clues", "題沒看提示就答對")}</p>
          {nextBook && <button className="story-next" onClick={nextBook.open}>
            <small>{nextBook.locked && "🔒 "}{tr("Cerita berikutnya","Next story","下一個故事")}</small>
            <strong>{nextBook.title} →</strong>
          </button>}
        </>}
        <div className="tools page-nav mt-auto pt-5">
          <button className="soft" disabled={page===0} onClick={()=>turn(page-1)}>← {tr("Sebelumnya","Previous","上一頁")}</button>
          <button className="primary" disabled={!!question && !correct} onClick={()=>turn(done?0:page+1)}>
            {done ? tr("Baca lagi","Read again","重讀") : tr("Lanjut","Next","下一頁")} →
          </button>
        </div>
      </div>
    </article>
  );
}

function Choices({question,picked,choose,pinyin,english}:{english:boolean;pinyin:boolean;question:StoryQuestion;picked:string;choose:(s:string)=>void}) {
  const [,options,answer,clue] = question;
  const [order] = useState(()=>acak([0,1,2]));
  return <div className="story-choices">
    {order.map((i,position)=>{
      const active = picked===options[i];
      return <button key={i} type="button" lang={english?"en":"zh-Hant"} aria-pressed={active}
        className={active ? i===answer ? "right" : "retry" : ""}
        onClick={() => {
          if (picked===options[answer] || active) return;
          answerSound(i===answer);
          choose(options[i]);
        }} aria-disabled={picked===options[answer]}>
        <span aria-hidden="true">{clue.icons ? <Pictograms text={clue.icons[i]}/> : "ABC"[position]}</span>
        <span>{english?options[i]:<Pinyin text={options[i]} show={pinyin} />}</span>
        {active && <b aria-hidden="true">{i===answer?"✓":"↻"}</b>}
      </button>;
    })}
  </div>;
}
