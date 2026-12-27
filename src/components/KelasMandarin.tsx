import { loadScreen } from "./Recovery";
import { Pinyin, PinyinSwitch } from "./Pinyin";
import WordSentence, { WordHint } from "./WordSentence";
import { useEffect, useRef, useState } from "react";
import { useBahasa } from "../i18n";
import { genres, storyFrame, type Genre, type Story, type Triple } from "../data/stories";
import { englishStories } from "../data/englishStories";
import { chineseStories } from "../data/chineseStories";
import Speaking from "./Speaking";
import { useStoryAudio } from "./useStoryAudio";
import { useDeviceStoryAudio } from "./useDeviceStoryAudio";
import { answerSound } from "./AnswerSound";
import MandarinVoice from "./MandarinVoice";
import "./Mandarin.css";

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
  const [genre, setGenre] = useState<Genre | "all">("all");
  const [pinyin, setPinyin] = useState(true);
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
  const count = stories.filter(item => completed[mode + item.id]).length;
  return (
    <section className="mandarin">
      <div className="library-heading" ref={heading}>
        <h1>{title}</h1>
        {index === null && <div className="tools">
          <small>{count} / {stories.length} {tr("selesai","completed","已完成")}</small>
          {!english && <PinyinSwitch active={pinyin} toggle={()=>setPinyin(!pinyin)} />}
          {!english && <MandarinVoice />}
        </div>}
        {index !== null && <button onClick={back} className="soft">← {tr("Kembali","Back","返回")}</button>}
      </div>
      {index === null && (
        <div className="movie-filters" role="group" aria-label={tr("Jenis cerita","Story genres","故事類型")}>
          <button aria-pressed={genre==="all"} onClick={()=>setGenre("all")}>{tr("Semua","All","全部")}</button>
          {Array.from(new Set(stories.map(book => book.genre))).map(key => (
            <button key={key} aria-pressed={genre===key} onClick={()=>setGenre(key)}>{tr(...genres[key])}</button>
          ))}
        </div>
      )}
      {index === null ? (
        <div className="shelf">
          {stories.map((entry,i) => {
            if (genre !== "all" && entry.genre !== genre) return null;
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
                <strong>{!english && label === entry.title[2] ? <Pinyin text={label} show={pinyin} /> : label}</strong>
                {english ? label !== entry.title[1] && <span lang="en">{entry.title[1]}</span> :
                  label !== entry.title[2] && <Pinyin text={entry.title[2]} show={pinyin} />}
              </span>
            </button>
            );
          })}
        </div>
      ) : <Reader english={english} story={stories[index]} onFinish={() => finish(mode+stories[index].id)}
          pinyin={pinyin} toggle={()=>setPinyin(!pinyin)} />}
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
  const { sheet, size, tile } = storyFrame(story, english, page ?? 0);
  const position = {width: size*102+"%", left: -1-(tile%size)*102+"%", top: -1-Math.floor(tile/size)*102+"%"};
  return (
    <span className="cover-art" aria-hidden="true">
      <img alt="" loading={page === undefined ? "lazy" : "eager"} src={previews["../assets/story-previews/"+sheet+".webp"]} style={position} />
      {/* Keep the cached preview visible until the entire detail sheet has arrived. */}
      {page !== undefined && <img key={sheet} className="reader-detail" alt="" decoding="async"
        src={illustrations["../assets/stories/"+sheet+".webp"]} style={position}
        onLoad={event => event.currentTarget.classList.add("loaded")} />}
    </span>
  );
}

type ReaderProps = {english:boolean; onFinish:()=>void; story: Story; pinyin: boolean; toggle: () => void};
function Reader({story,onFinish,english,pinyin,toggle}:ReaderProps) {
  const tr = useText();
  const {bahasa}=useBahasa();
  const [page, setPage] = useState(0);
  const recorded = useStoryAudio(english ? story.englishAudio : undefined, page, setPage);
  const device = useDeviceStoryAudio(!recorded || recorded.failed, story, english, page, setPage);
  const narration = device ?? recorded;
  const [meaning, setMeaning] = useState(false);
  const [picked, setPicked] = useState("");
  const line = story.lines[page];
  const question = story.quiz[page-story.lines.length];
  const done = !line && !question;
  const correct = question && picked === question[1][question[2]];
  const turn = (n:number) => {
    narration?.stop();
    if (n === story.lines.length + story.quiz.length) onFinish();
    setPage(n);
    setPicked("");
  };
  return (
    <article className="reader">
      <Art story={story} english={english} page={page} />
      <div className="page-text">
        <small>{tr(...story.title)} · {Math.min(page+1,story.lines.length+story.quiz.length)}/{story.lines.length+story.quiz.length}</small>
        {line ? (
          <>
            <Speaking key={page} line={english?line[1]:line[2]} english={english} narration={narration}
              retryRecording={device && recorded?.failed ? () => { device.stop(); recorded.retry(); } : undefined}
              renderLine={controls => <>
                <h2><WordSentence {...controls} english={english} text={english?line[1]:line[2]} show={!english && pinyin} /></h2>
                {page === 0 && <WordHint />}
                {meaning && <p>{english ? tr(line[0],line[0],line[2]):tr(line[0],line[1],line[1])}</p>}
              </>}>
              {!english && <PinyinSwitch active={pinyin} toggle={toggle} />}
              {(!english || bahasa!=="en") && <button className="soft" aria-pressed={meaning} onClick={()=>setMeaning(!meaning)}>{tr("Terjemahan","Translation",english?"中文翻譯":"英文翻譯")}</button>}
            </Speaking>
          </>
        ) : question ? (
          <>
            <h2>{english?<WordSentence english text={question[0]} />:<WordSentence text={question[0]} show={pinyin} />}</h2>
            {!english && <PinyinSwitch active={pinyin} toggle={toggle} />}
            <Choices english={english} pinyin={pinyin} options={question[1]} picked={picked} choose={setPicked} answer={question[2]} />
          </>
        ) : <h2>🌸 {tr("Cerita selesai!","Story complete!","讀完了！")}</h2>}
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

function Choices({options,picked,answer,choose,pinyin,english}:{english:boolean;pinyin:boolean;options:string[];picked:string;answer:number;choose:(s:string)=>void}) {
  const tr = useText();
  const correct = picked === options[answer];
  return (
    <>
      <div className="tools mt-3">
        {options.map((text) => (
          <button key={text} className="soft" lang={english?"en":"zh-Hant"} aria-pressed={picked===text} onClick={() => {if (text!==picked) answerSound(text===options[answer]); choose(text);}}>{english?text:<Pinyin text={text} show={pinyin} />}</button>
        ))}
      </div>
      <p role="status" className={correct ? "text-emerald-700" : "text-rose-700"}>
        {picked && (correct ? tr("Tepat!","Correct!","答對了！") : tr("Coba lagi","Try again","再試一次"))}
      </p>
    </>
  );
}
