import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { Adventure } from "../data/adventures";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { acak } from "../lib/util";
import { answerSound } from "./AnswerSound";
import { Pinyin } from "./Pinyin";
import { bisa, SpeakerIcon, ucapkan } from "./Suara";
import "./MandarinJuniorGame.css";

type Props = { grade: 1 | 2 | 3; mission: Adventure; readings: boolean; onComplete: () => void };
type ActivityProps = Props & { round: number; solved: boolean; win: (i: number) => void; hint: (message: string) => void; speak: (text: string) => void };
const pictures: Record<number, string[]> = {
  0: ["🌅", "☀️", "🌙"], 1: ["🐟", "🐟🐟", "🐟🐟🐟"], 2: ["⬅️", "➡️", "⏺️"],
  3: ["🔴", "🟡", "🔵"], 4: ["●", "▲", "■"], 5: ["🌞", "🌧️", "🌨️"],
  8: ["☀️", "🌙", "✨"], 10: ["🐱", "🐶", "🐰"], 11: ["🐷", "🐄", "🐤"],
  15: ["🍎", "🍌", "🍉"], 16: ["🥕", "🍅", "🌽"], 20: ["✏️", "📖", "🎒"],
  21: ["⚽", "🧸", "🧱"], 22: ["👒", "👕", "👟"], 24: ["👋", "👏", "⬆️"],
};
const routeBook = [[0,2], [1,0], [2,1,0]];
const locations = [3, 5, 4];
const adjacent = (a: number, b: number) =>
  Math.abs(a % 3 - b % 3) + Math.abs(Math.floor(a / 3) - Math.floor(b / 3)) === 1;
function Icon({ mission, i }: { mission: Adventure; i: number }) {
  return <span aria-hidden="true" className={"mj-icon" + (mission.id === 1 ? " fish" : "")}>{pictures[mission.id][i]}</span>;
}

export default function MandarinJuniorGame(props: Props) {
  return <JuniorGame key={props.grade + "-" + props.mission.id} {...props}/>;
}

function JuniorGame(props: Props) {
  const { grade, mission, readings, onComplete } = props;
  const tr = translate(useBahasa().bahasa);
  const [round, setRound] = useState(0);
  const [solved, setSolved] = useState(false);
  const [message, setMessage] = useState("");
  const [wordIndex, setWordIndex] = useState(0);
  const [voiceFailed, setVoiceFailed] = useState(false);
  const readAloud = useRef(false);
  const finished = useRef(false);
  const region = useRef<HTMLElement>(null);
  useEffect(() => () => { if (readAloud.current) window.speechSynthesis?.cancel(); }, []);
  function speak(text: string) {
    setVoiceFailed(!bisa);
    if (bisa) {
      readAloud.current = true;
      ucapkan(text, false, true, () => setVoiceFailed(true));
    }
  }
  function win(i: number) {
    answerSound(true);
    setWordIndex(i);
    setMessage("");
    setSolved(true);
    speak(mission.words[i]);
  }
  function next() {
    if (!solved || finished.current) return;
    if (round === 2) { finished.current = true; onComplete(); return; }
    setRound(round + 1);
    setSolved(false);
    setMessage("");
    region.current?.focus({ preventScroll: true });
  }
  const activity = { ...props, round, solved, win, hint: setMessage, speak };
  const title = grade === 1 ? tr("Kantor pos Bibi", "Bibi’s post office", "嗶嗶郵局") : grade === 2 ?
    tr("Album pasangan", "The matching album", "翻牌配對相簿") : tr("Ekspedisi kelinci", "Bunny’s expedition", "小兔探險隊");
  const directions = grade === 1 ?
    tr("Pilih perangko kata untuk petunjuk ini, lalu ketuk kotak pos bergambar yang cocok.", "Pick the word stamp for this clue, then tap the matching picture mailbox.", "根據線索挑選詞語郵票，再點選圖片相符的郵筒。") :
    grade === 2 ? tr("Balik satu kartu gambar dan satu kartu kata. Temukan tiga pasangan.", "Turn over a picture and a word. Find all three pairs.", "翻開一張圖片卡和一張詞語卡，找出三組配對。") :
    tr("Ketuk petak di sebelah kelinci untuk melangkah. Di tujuan yang sesuai, ketuk stempel.", "Tap a square next to Bunny to move. Stamp each matching stop in order.", "點小兔旁邊的格子移動，依序在相符的地點蓋章。");
  return <section className={"mandarin-junior mj-grade-" + grade} tabIndex={-1} ref={region}>
    <header className="mj-head">
      <div className="mj-progress"><span>{tr("Ronde", "Round", "回合")} {round + 1} / 3</span>
        <span aria-hidden="true">{[0,1,2].map(i => <i key={i} className={i < round || (i === round && solved) ? "mj-filled" : ""}/>)}</span>
      </div>
      <h3>{title}</h3><p>{directions}</p>
    </header>
    {grade === 1 ? <PostOffice key={round} {...activity}/> : grade === 2 ? <Album {...activity}/> : <Expedition key={round} {...activity}/>}
    <footer className={"mj-status" + (solved ? " mj-success" : "")}>
      <div aria-live="polite">{solved ? <>
        <strong><Pinyin text={mission.words[wordIndex]} show={readings}/></strong> · {tr(...mission.meanings[wordIndex])}
        {round === 2 && <p>{tr(...mission.ending)}</p>}
      </> : message}</div>
      {solved && <button type="button" className="mj-next" onClick={next}>{round < 2 ?
        tr("Lanjut", "Next", "下一回合") : tr("Selesaikan misi", "Finish mission", "完成任務")} →</button>}
    </footer>
    {voiceFailed && <small role="status" className="mj-voice-note">{tr("Suara Mandarin belum tersedia di perangkat ini.", "Mandarin audio is unavailable on this device.", "此裝置目前無法播放華語語音。")}</small>}
  </section>;
}

function PostOffice({ mission, readings, round, solved, win, hint, speak }: ActivityProps) {
  const tr = translate(useBahasa().bahasa);
  const [stamp, setStamp] = useState<number | null>(null);
  // PostOffice is keyed by round, so a hint, voice change or retry never moves a button.
  const [stamps] = useState(() => acak([0,1,2]));
  const [mailboxes] = useState(() => acak([0,1,2]));
  const meaning = (i: number) => tr(...mission.meanings[i]);
  function post(dest: number) {
    if (stamp === null) { hint(tr("Pilih perangko kata dulu.", "Pick a word stamp first.", "先選一張詞語郵票。")); return; }
    if (stamp === round && dest === round) { win(round); return; }
    answerSound(false);
    if (stamp !== round) {
      hint(tr("Coba perangko untuk", "Try the stamp for", "試試看這個意思的郵票") + " “" + meaning(round) + "” · " + mission.words[round]);
      setStamp(null);
    } else hint(tr("Perangkonya tepat! Cari gambar untuk", "The stamp is right! Find the picture for", "郵票選對了！找找相符的圖片") + " “" + meaning(round) + "”.");
  }
  return <>
    <div className="mj-post">
      <div className="mj-postcard">
        <span className="mj-postmark" aria-hidden="true">✉</span>
        <p>{tr(...mission.clues[round])}</p>
        <div className="mj-stamp-slot">{stamp === null ? "✧" : <Pinyin text={mission.words[stamp]} show={readings}/>}</div>
      </div>
      <div className="mj-boxes">{mailboxes.map(i =>
        <button key={i} type="button" disabled={solved} data-destination={i} onClick={() => post(i)} aria-label={meaning(i)}>
          <Icon mission={mission} i={i}/><span className="mj-mail-slot" aria-hidden="true"/>
        </button>)}</div>
    </div>
    <div className="mj-stamps">{stamps.map(i => <button type="button" key={i} data-word={i} disabled={solved}
      aria-pressed={stamp === i} aria-label={mission.words[i]} onClick={() => {setStamp(i); hint(""); speak(mission.words[i]);}}>
      <Pinyin text={mission.words[i]} show={readings}/>
    </button>)}</div>
  </>;
}

type Card = { i: number; picture: boolean };
function Album({ mission, readings, solved, win, hint, speak }: ActivityProps) {
  const tr = translate(useBahasa().bahasa);
  const [matched, setMatched] = useState<number[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [peek, setPeek] = useState(false);
  const [cards] = useState<Card[]>(() => acak(mission.words.flatMap((_,i) => [{ i, picture:true }, { i, picture:false }])));
  const mismatch = open.length === 2;
  function flip(index: number) {
    if (solved || mismatch || peek || open.includes(index) || matched.includes(cards[index].i)) return;
    const card = cards[index];
    if (!card.picture) speak(mission.words[card.i]);
    hint("");
    if (!open.length) { setOpen([index]); return; }
    const first = cards[open[0]];
    if (first.i === card.i && first.picture !== card.picture) {
      setOpen([]); setMatched([...matched, card.i]); win(card.i);
    } else {
      setOpen([...open, index]);
      hint(first.picture === card.picture ? tr("Coba pasangkan satu gambar dengan satu kata.", "Try pairing one picture with one word.", "試著用一張圖片卡配一張詞語卡。") :
        tr("Ingat letaknya. Cari pasangan untuk", "Remember their places. Look for the match for", "記住它們的位置，再找找相符的卡片") + " “" + tr(...mission.meanings[first.i]) + "” · " + mission.words[first.i]);
      answerSound(false);
    }
  }
  const active = solved ? matched[matched.length - 1] : open.length ? cards[open[0]].i : [0,1,2].find(i => !matched.includes(i));
  return <div className="mj-album">
    <div className="mj-album-tools">
      <p>{active !== undefined && tr(...mission.clues[active])}</p>
      <button type="button" className="mj-peek" aria-pressed={peek} disabled={solved} onClick={() => {
        setOpen([]); setPeek(!peek); hint("");
      }}>{peek ? tr("Tutup kartu", "Hide cards", "蓋回卡片") : tr("Intip kartu", "Peek at cards", "看看卡片")}</button>
    </div>
    <div className="mj-deck">{cards.map((card,index) => {
      const found = matched.includes(card.i);
      const visible = found || peek || open.includes(index);
      const kind = card.picture ? tr("Gambar", "Picture", "圖片") : tr("Kata", "Word", "詞語");
      const caption = card.picture ? tr(...mission.meanings[card.i]) : mission.words[card.i];
      return <button key={index} type="button" data-picture={card.picture ? card.i : undefined} data-word={card.picture ? undefined : card.i}
        className={(visible ? "mj-face " : "mj-back ") + (found ? "mj-found " : "") + (card.picture ? "mj-pic-card" : "mj-word-card")}
        aria-label={kind + " " + (index + 1) + (visible ? " · " + caption : "")}
        disabled={solved || mismatch || visible} onClick={() => flip(index)}>
        {visible ? card.picture ? <Icon mission={mission} i={card.i}/> : <Pinyin text={mission.words[card.i]} show={readings}/> :
          <><span aria-hidden="true">{card.picture ? "❀" : "文"}</span><small>{kind}</small></>}
        {found && <b className="mj-tick" aria-hidden="true">✓</b>}
      </button>;
    })}</div>
    {mismatch && <button type="button" className="mj-retry" onClick={() => {setOpen([]); hint("");}}>
      ↻ {tr("Balik lagi", "Turn cards back", "蓋回再試")}
    </button>}
  </div>;
}

function Expedition({ mission, readings, solved, round, win, hint, speak }: ActivityProps) {
  const tr = translate(useBahasa().bahasa);
  const [cell, setCell] = useState(7);
  const [visits, setVisits] = useState(0);
  const grid = useRef<HTMLDivElement>(null);
  const route = routeBook[round];
  const target = route[Math.min(visits, route.length - 1)];
  function move(to: number) {
    if (!solved && to >= 0 && to < 9 && adjacent(cell,to)) { setCell(to); hint(""); }
  }
  function arrows(e: KeyboardEvent<HTMLDivElement>) {
    const delta: Record<string, number> = {ArrowUp:-3, ArrowDown:3, ArrowLeft:-1, ArrowRight:1};
    if (!(e.key in delta)) return;
    e.preventDefault();
    const to = cell + delta[e.key];
    move(to);
    grid.current?.focus({ preventScroll: true });
  }
  function visit() {
    if (cell !== locations[target]) {
      hint(tr(...mission.clues[target]) + " (" + tr(...mission.meanings[target]) + ")");
      answerSound(false);
      return;
    }
    setVisits(visits + 1);
    if (visits + 1 === route.length) win(target);
    else { speak(mission.words[target]); answerSound(true); hint(tr("Stempel didapat! Lanjut ke tujuan berikut.", "Stamped! Head to the next stop.", "蓋好章了！前往下一站。")); }
  }
  return <div className="mj-expedition">
    <div className="mj-itinerary"><ol>{route.map((word,i) => <li key={i} aria-current={i === visits ? "step" : undefined} className={i < visits ? "mj-visited" : ""}>
      {i < visits ? "✓ " : (i+1) + " "}<Pinyin text={mission.words[word]} show={readings}/>
    </li>)}</ol><button type="button" className="mj-listen" onClick={() => speak(mission.words[target])} aria-label={tr("Dengarkan tujuan", "Hear the next stop", "聽聽目的地")}><SpeakerIcon/></button></div>
    <div className="mj-map"><div className="mj-board" tabIndex={0} ref={grid} onKeyDown={arrows} role="group" aria-label={tr("Peta kelinci", "Bunny’s map", "小兔地圖")}>
      {Array.from({length:9},(_,i) => {
        const landmark = locations.indexOf(i);
        const label = landmark < 0 ? tr("Jalan", "Path", "小路") : tr(...mission.meanings[landmark]);
        return <button type="button" key={i} data-cell={i} className={i === cell ? "mj-bunny-here" : ""}
          aria-label={(i+1) + " · " + label + (cell === i ? " · 🐰" : "")} onClick={() => move(i)} aria-disabled={solved || !adjacent(cell,i)}>
          {landmark >= 0 ? <Icon mission={mission} i={landmark}/> : <span className="mj-path-dot" aria-hidden="true">•</span>}
          {cell === i && <span className="mj-bunny" aria-hidden="true">🐰</span>}
        </button>;
      })}
    </div></div>
    <button className="mj-visit" type="button" disabled={solved} onClick={visit}>⚑ {tr("Stempel di sini", "Stamp here", "在這裡蓋章")}</button>
  </div>;
}
