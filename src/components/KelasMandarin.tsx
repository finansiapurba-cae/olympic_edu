import { Pinyin, PinyinSwitch } from "./Pinyin";
import { useEffect, useRef, useState } from "react";
import { useBahasa } from "../i18n";
import { stories, type Triple } from "../data/stories";
import TombolSuara, { ucapkan } from "./Suara";
import Tocfl from "./Tocfl";
import "./Mandarin.css";

export type ModeMandarin = "stories" | "video" | "tocfl";
type Props = {
  mode: ModeMandarin;
  storageKey: string;
  completed: Record<string, number>;
  finish: (id: string) => void;
  /** free trial: only the first story and first video are open; TOCFL is locked */
  trial?: boolean;
  onLangganan?: () => void;
};

function useText() {
  const { bahasa } = useBahasa();
  return (...labels: Triple) => labels[bahasa === "id" ? 0 : bahasa === "en" ? 1 : 2];
}

const films: {title:Triple; words:string[]; meanings:Triple[]}[] = [
  { title: ["Salam sepanjang hari","A day of greetings","早晚問候"], words: ["早安","午安","晚安"], meanings: [["Selamat pagi","Good morning","早上"],["Selamat siang","Good afternoon","中午"],["Selamat tidur","Good night","睡前"]] },
  { title: ["Menghitung ikan","Count the fish","數一數小魚"], words: ["一條魚","兩條魚","三條魚"], meanings: [["Satu ikan","One fish","1"],["Dua ikan","Two fish","2"],["Tiga ikan","Three fish","3"]] },
  { title: ["Di mana kelincinya?","Where’s the rabbit?","兔子在哪裡？"], words: ["左邊","右邊","中間"], meanings: [["Kiri","Left","←"],["Kanan","Right","→"],["Tengah","Middle","→ ● ←"]] },
];

const moviePath = (i:number) => import.meta.env.BASE_URL + "video/mandarin-" + i;

export default function KelasMandarin({mode,storageKey,completed,finish,trial,onLangganan}: Props) {
  const tr = useText();
  const [index, setIndex] = useState<number | null>(null);
  const subscribe = tr("BERLANGGANAN","SUBSCRIBE","訂閱");
  if (mode === "tocfl") return trial ? (
    <section className="mandarin exam trial-lock">
      <h1>🔒 TOCFL · Band A</h1>
      <p>{tr("Latihan TOCFL terbuka untuk pelanggan. Selama coba gratis, kamu bisa mencoba Topik 1, satu cerita, dan satu video.",
        "TOCFL practice is for subscribers. During the free trial you can try Topic 1, one story and one video.",
        "TOCFL 練習僅供訂閱者使用。免費試用期間可以體驗主題 1、一個故事和一部影片。")}</p>
      {onLangganan && <button className="primary mt-4" onClick={onLangganan}>{subscribe}</button>}
    </section>
  ) : <Tocfl storageKey={storageKey} />;
  const video = mode === "video";
  const title = video ? tr("Video interaktif","Interactive videos","互動影片") : tr("Perpustakaan cerita","Story library","故事書房");
  const back = () => setIndex(null);
  return (
    <section className="mandarin">
      <div className="library-heading">
        <h1>{title}</h1>
        {index !== null && <button onClick={back} className="soft">← {tr("Kembali","Back","返回")}</button>}
      </div>
      {index === null ? (
        <div className={video ? "shelf movies" : "shelf"}>
          {(video ? films : stories).map((entry: {title:Triple},i) => {
            const locked = !!trial && i > 0;
            return (
            <button className={locked ? "cover locked" : "cover"} key={i} onClick={() => locked ? onLangganan?.() : setIndex(i)}
              aria-label={locked ? tr(...entry.title) + " · " + subscribe : undefined}>
              {video ? <img src={moviePath(i)+".jpg"} alt="" /> : <Art index={i} />}
              <span className="book-info">
                <small>{locked && "🔒 "}{video ? "▶ 18s · 3 " + tr("soal","questions","題") : tr(...stories[i].genre) + " · " + stories[i].level}
                  {completed[mode+i] && " ✓"}
                </small>
                <strong>{tr(...entry.title)}</strong>
                <span lang="zh-Hant">{video ? films[i].words.join(" · ") : entry.title[2]}</span>
              </span>
            </button>
            );
          })}
        </div>
      ) : trial && index > 0 ? null : video ? <Movie index={index} onFinish={() => finish(mode+index)} /> :
        <Reader index={index} onFinish={() => finish(mode+index)} />}
    </section>
  );
}

function Art({index}: {index:number}) {
  return <span aria-hidden="true" className="cover-art" style={{backgroundPosition: (index%2)*100+"% "+Math.floor(index/2)*100+"%"}} />;
}

function Reader({index,onFinish}:{index:number;onFinish:()=>void}) {
  const tr = useText();
  const story = stories[index];
  const [page, setPage] = useState(0);
  const [pinyin, setPinyin] = useState(true);
  const [meaning, setMeaning] = useState(false);
  const [picked, setPicked] = useState("");
  const line = story.lines[page];
  const question = story.quiz[page-story.lines.length];
  const done = !line && !question;
  const correct = question && picked === question[1][question[2]];
  const turn = (n:number) => {
    if (n === story.lines.length + story.quiz.length) onFinish();
    setPage(n);
    setPicked("");
  };
  return (
    <article className="reader">
      <Art index={index} />
      <div className="page-text">
        <small>{tr(...story.title)} · {Math.min(page+1,story.lines.length+2)}/{story.lines.length+2}</small>
        {line ? (
          <>
            <h2><Pinyin text={line[0]} reading={line[1]} show={pinyin} /></h2>
            {meaning && <p>{tr(line[2],line[3],line[3])}</p>}
            <div className="tools">
              <PinyinSwitch active={pinyin} toggle={()=>setPinyin(!pinyin)} />
              <button className="soft" aria-pressed={meaning} onClick={()=>setMeaning(!meaning)}>{tr("Terjemahan","Translation","英文翻譯")}</button>
            </div>
            <TombolSuara key={page} teks={line[0]} chinese />
          </>
        ) : question ? (
          <>
            <h2><Pinyin text={question[0]} show={pinyin} /></h2>
            <PinyinSwitch active={pinyin} toggle={()=>setPinyin(!pinyin)} />
            <Choices pinyin={pinyin} options={question[1]} picked={picked} choose={setPicked} answer={question[2]} />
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

function Choices({options,picked,answer,choose,pinyin}:{pinyin:boolean;options:string[];picked:string;answer:number;choose:(s:string)=>void}) {
  const tr = useText();
  const correct = picked === options[answer];
  return (
    <>
      <div className="tools mt-3">
        {options.map((text) => (
          <button key={text} className="soft" lang="zh-Hant" aria-pressed={picked===text} onClick={() => choose(text)}><Pinyin text={text} show={pinyin} /></button>
        ))}
      </div>
      <p role="status" className={correct ? "text-emerald-700" : "text-rose-700"}>
        {picked && (correct ? tr("Tepat!","Correct!","答對了！") : tr("Coba lagi","Try again","再試一次"))}
      </p>
    </>
  );
}

function Movie({index,onFinish}:{index:number;onFinish:()=>void}) {
  const tr = useText();
  const film = films[index];
  const player = useRef<HTMLVideoElement>(null);
  const [pinyin,setPinyin] = useState(true);
  const [scene,setScene] = useState(0);
  const [quiz,setQuiz] = useState(false);
  const [playing,setPlaying] = useState(false);
  const [picked,setPicked] = useState("");
  const [error,setError] = useState(false);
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
    ucapkan(film.words[n],false,true);
  }
  function stop() {
    player.current?.pause();
    setQuiz(true);
  }
  return (
    <article className="cinema">
      <div className="movie-frame">
      <video ref={player} playsInline preload="metadata" poster={moviePath(index)+".jpg"} src={moviePath(index)+".mp4"}
        onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
        onTimeUpdate={(e)=>{if (!quiz && !done && e.currentTarget.currentTime >= scene*6+5.6) stop()}}
        onEnded={stop} onError={()=>setError(true)} aria-label={tr(...film.title)} />
        <span>{quiz || done ? "?" : <Pinyin text={film.words[scene]} show={pinyin} />}</span>
      </div>
      <div className="page-text">
        <small>{tr(...film.title)} · {Math.min(3,scene+1)}/3</small>
        {error ? <p>{tr("Video tidak tersedia.","Video unavailable.","影片無法播放。")}</p>
        : done ? <><h2>🌸 3 / 3</h2><button className="soft" onClick={()=>play(0)}>↻ {tr("Ulangi","Replay","重播")}</button></>
        : quiz ? (
          <>
            <h2>{tr("Pilih kata untuk","Choose the words for","選出對應詞語")} “{tr(...film.meanings[scene])}”</h2>
            <PinyinSwitch active={pinyin} toggle={()=>setPinyin(!pinyin)} />
            <Choices pinyin={pinyin} options={order} picked={picked} choose={setPicked} answer={order.indexOf(film.words[scene])} />
            <div className="tools mt-3">
              <button className="soft" onClick={()=>play(scene)}>↻ {tr("Ulangi","Replay","重播")}</button>
              <button className="primary" disabled={!correct} onClick={()=>{
                if(scene<2) play(scene+1);
                else { setScene(3); onFinish(); }
              }}>{scene===2 ? tr("Selesai","Finish","完成") : tr("Lanjut","Next","繼續")} →</button>
            </div>
          </>
        ) : <>
          <h2>{tr(...film.meanings[scene])}</h2>
          <PinyinSwitch active={pinyin} toggle={()=>setPinyin(!pinyin)} />
          <button className="primary" onClick={()=>{
            const v=player.current;
            if(playing) v?.pause();
            else if (v && v.currentTime>scene*6) v.play().catch(()=>setPlaying(false));
            else play(scene);
          }}>{playing ? tr("Jeda","Pause","暫停") : "▶ "+tr("Putar","Play","播放")}</button>
        </>}
      </div>
    </article>
  );
}
