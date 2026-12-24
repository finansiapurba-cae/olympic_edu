import { Pinyin, PinyinSwitch } from "./Pinyin";
import WordSentence, { WordHint } from "./WordSentence";
import { useEffect, useRef, useState } from "react";
import { useBahasa } from "../i18n";
import { genres, storyFrame, type Genre, type Story, type Triple } from "../data/stories";
import { englishStories } from "../data/englishStories";
import { chineseStories } from "../data/chineseStories";
import { collections, films as mandarinFilms, type Collection } from "../data/films";
import Speaking from "./Speaking";
import { useStoryAudio } from "./useStoryAudio";
import { answerSound } from "./AnswerSound";
import MandarinVoice from "./MandarinVoice";
import { ucapkan } from "./Suara";
import Tocfl from "./Tocfl";
import "./Mandarin.css";

export type ModeMandarin = "stories" | "video" | "tocfl";
type Props = {
  mode: ModeMandarin;
  english?: boolean;
  storageKey: string;
  completed: Record<string, number>;
  finish: (id: string) => void;
  /** free trial: only the first story and first video are open; the full exams are locked */
  trial?: boolean;
  onLangganan?: () => void;
};

function useText() {
  const { bahasa } = useBahasa();
  return (...labels: Triple) => labels[bahasa === "id" ? 0 : bahasa === "en" ? 1 : 2];
}

const moviePath = (i:number) => import.meta.env.BASE_URL + "video/mandarin-" + i;
// The first three legacy clips have Chinese text baked into their frames.
const englishFilms = mandarinFilms.filter(f=>f.id>=3).map(f=>({...f,words:f.meanings.map(m=>m[1])}));

export default function KelasMandarin({mode,storageKey,completed,finish,trial,onLangganan,english=false}: Props) {
  const tr = useText();
  const films=english?englishFilms:mandarinFilms;
  const stories = english ? englishStories : chineseStories;
  const [index, setIndex] = useState<number | null>(null);
  const [group, setGroup] = useState<Collection | "all">("all");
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
  const video = mode === "video";
  const coverId = (i: number) => video ? "movie-" + films[i].id : "story-" + stories[i].id;
  const title = video ? tr("Video interaktif","Interactive videos","互動影片") : tr("Perpustakaan cerita","Story library","故事書房");
  const back = () => {
    if (index !== null) lastCover.current = coverId(index);
    setIndex(null);
  };
  const entries = video ? films : stories;
  const count = entries.filter(item => completed[mode + item.id]).length;
  return (
    <section className="mandarin">
      <div className="library-heading" ref={heading}>
        <h1>{title}</h1>
        {index === null && <div className="tools">
          <small>{count} / {entries.length} {tr("selesai","completed","已完成")}</small>
          {!video && !english && <PinyinSwitch active={pinyin} toggle={()=>setPinyin(!pinyin)} />}
          {!english && <MandarinVoice />}
        </div>}
        {index !== null && <button onClick={back} className="soft">← {tr("Kembali","Back","返回")}</button>}
      </div>
      {index === null && !video && (
        <div className="movie-filters" role="group" aria-label={tr("Jenis cerita","Story genres","故事類型")}>
          <button aria-pressed={genre==="all"} onClick={()=>setGenre("all")}>{tr("Semua","All","全部")}</button>
          {Array.from(new Set(stories.map(book => book.genre))).map(key => (
            <button key={key} aria-pressed={genre===key} onClick={()=>setGenre(key)}>{tr(...genres[key])}</button>
          ))}
        </div>
      )}
      {video && index === null && (
        <div className="movie-filters" role="group" aria-label={tr("Topik video","Video topics","影片主題")}>
          {(["all", ...Object.keys(collections)] as const).map(key => {
            const category = key as Collection | "all";
            return <button key={category} aria-pressed={group===category} onClick={()=>setGroup(category)}>
              {category==="all" ? tr("Semua","All","全部") : tr(...collections[category])}
            </button>;
          })}
        </div>
      )}
      {index === null ? (
        <div className={video ? "shelf movies" : "shelf"}>
          {entries.map((entry,i) => {
            const film = video ? films[i] : undefined;
            if (film && group !== "all" && film.group !== group) return null;
            if (!video && genre !== "all" && stories[i].genre !== genre) return null;
            const locked = !!trial && i > 0;
            const label = tr(...entry.title);
            return (
            <button className={locked ? "cover locked" : "cover"} key={entry.id} id={coverId(i)} onClick={() => locked ? onLangganan?.() : setIndex(i)}
              aria-label={locked ? label + " · " + subscribe : undefined}>
              {film ? <img width={960} height={540} loading="lazy" src={moviePath(film.id)+".jpg"} alt="" /> : <Art story={stories[i]} english={english} />}
              <span className="book-info">
                <small>{locked && "🔒 "}{film ? "▶ 18s · " + film.words.length + " " + tr("soal","questions","題") : tr(...genres[stories[i].genre]) + " · " + stories[i].level}
                  {completed[mode+entry.id] && " ✓"}
                </small>
                <strong>{!film && !english && label === entry.title[2] ? <Pinyin text={label} show={pinyin} /> : label}</strong>
                {film ? <span lang={english?"en":"zh-Hant"}>{film.words.join(" · ")}</span> :
                  english ? label !== entry.title[1] && <span lang="en">{entry.title[1]}</span> :
                  label !== entry.title[2] && <Pinyin text={entry.title[2]} show={pinyin} />}
              </span>
            </button>
            );
          })}
        </div>
      ) : trial && index > 0 ? null : video ? <Movie english={english} index={index} onFinish={() => finish(mode+films[index].id)} /> :
        <Reader english={english} story={stories[index]} onFinish={() => finish(mode+stories[index].id)}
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

type ActivityProps = {index:number;english:boolean;onFinish:()=>void};
type ReaderProps = Omit<ActivityProps, "index"> & {story: Story; pinyin: boolean; toggle: () => void};
function Reader({story,onFinish,english,pinyin,toggle}:ReaderProps) {
  const tr = useText();
  const {bahasa}=useBahasa();
  const [page, setPage] = useState(0);
  const narration = useStoryAudio(english ? story.englishAudio : undefined, page, setPage);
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
            <h2>{english?<WordSentence english text={line[1]} />:<WordSentence text={line[2]} show={pinyin} />}</h2>
            {english && page === 0 && <WordHint />}
            {meaning && <p>{english ? tr(line[0],line[0],line[2]):tr(line[0],line[1],line[1])}</p>}
            <Speaking key={page} line={english?line[1]:line[2]} english={english} narration={narration}>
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

function Movie({index,onFinish,english}:ActivityProps) {
  const tr = useText();
  const { bahasa } = useBahasa();
  const film = (english?englishFilms:mandarinFilms)[index];
  const player = useRef<HTMLVideoElement>(null);
  const [pinyin,setPinyin] = useState(true);
  const [scene,setScene] = useState(0);
  const [quiz,setQuiz] = useState(false);
  const [playing,setPlaying] = useState(false);
  const [picked,setPicked] = useState("");
  const [error,setError] = useState(false);
  const [src,setSrc] = useState<string>();
  useEffect(() => {
    // Load just this short clip. Static hosts may ignore byte ranges and
    // restart playback at zero when seeking to a later checkpoint.
    const path = moviePath(film.id)+".mp4";
    if (location.protocol === "file:") { setSrc(path); return; }
    const controller = new AbortController();
    let url: string | undefined;
    fetch(path,{signal:controller.signal}).then(response => {
      if (!response.ok) throw Error("Video unavailable");
      return response.blob();
    }).then(blob => {
      if (!controller.signal.aborted) {
        url = URL.createObjectURL(blob);
        setSrc(url);
      }
    }).catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => { controller.abort(); if (url) URL.revokeObjectURL(url); };
  }, [film.id]);
  const done = scene === 3;
  const correct = !done && picked === film.words[scene];
  const order = [1,2,0].map((n) => film.words[(n+index)%3]);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  function play(n:number) {
    const v = player.current;
    if (!v || error) return;
    setQuiz(false);
    setPicked("");
    setScene(n);
    v.currentTime = n*6;
    v.play().catch(()=>setPlaying(false));
    ucapkan(film.words[n],false,!english,undefined,film.id*3+n);
  }
  function stop() {
    player.current?.pause();
    setQuiz(true);
  }
  return (
    <article className="cinema">
      <div className="movie-frame">
      <video ref={player} playsInline preload="metadata" poster={moviePath(film.id)+".jpg"} src={src}
        onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
        onTimeUpdate={(e)=>{if (!quiz && !done && e.currentTarget.currentTime >= scene*6+5.6) stop()}}
        onEnded={stop} onError={()=>setError(true)} aria-label={tr(...film.title)} />
        <span>{quiz || done ? "?" : english?<b><WordSentence english text={film.words[scene]} /></b>:<Pinyin text={film.words[scene]} show={pinyin} />}</span>
      </div>
      <div className="page-text">
        <small>{tr(...film.title)} · {Math.min(3,scene+1)}/3</small>
        {error ? <p>{tr("Video tidak tersedia.","Video unavailable.","影片無法播放。")}</p>
        : done ? <><h2>🌸 3 / 3</h2><button className="soft" onClick={()=>play(0)}>↻ {tr("Ulangi","Replay","重播")}</button></>
        : quiz ? (
          <>
            <h2>{english ? tr("Apa yang kamu lihat?","What did you see?","你看到了什麼？") :
              tr("Pilih kata untuk","Choose the words for","選出對應詞語")+" “"+tr(...film.meanings[scene])+"”"}</h2>
            {!english && <PinyinSwitch active={pinyin} toggle={()=>setPinyin(!pinyin)} />}
            <Choices english={english} pinyin={pinyin} options={order} picked={picked} choose={setPicked} answer={order.indexOf(film.words[scene])} />
            <div className="tools mt-3">
              <button className="soft" onClick={()=>play(scene)}>↻ {tr("Ulangi","Replay","重播")}</button>
              <button className="primary" disabled={!correct} onClick={()=>{
                if(scene<2) play(scene+1);
                else { setScene(3); onFinish(); }
              }}>{scene===2 ? tr("Selesai","Finish","完成") : tr("Lanjut","Next","繼續")} →</button>
            </div>
          </>
        ) : <>
          <h2>{english && bahasa === "en" ? <WordSentence english text={film.words[scene]} /> : tr(...film.meanings[scene])}</h2>
          {!english && <PinyinSwitch active={pinyin} toggle={()=>setPinyin(!pinyin)} />}
          <button className="primary" disabled={!src} onClick={()=>{
            const v=player.current;
            if(playing) v?.pause();
            else if (v && v.currentTime>scene*6) v.play().catch(()=>setPlaying(false));
            else play(scene);
          }}>{!src ? tr("Memuat…","Loading…","載入中…") : playing ? tr("Jeda","Pause","暫停") : "▶ "+tr("Putar","Play","播放")}</button>
        </>}
      </div>
    </article>
  );
}
