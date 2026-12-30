import { useRef, useState, type DragEvent, type ReactNode } from "react";
import type { Adventure } from "../data/adventures";
import type { Triple } from "../data/stories";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { acak } from "../lib/util";
import { answerSound } from "./AnswerSound";
import { SpeakerIcon, ucapkan } from "./Suara";
import "./EnglishJuniorGame.css";

type Props = { grade: 1 | 2 | 3; mission: Adventure; onComplete: () => void };
const racers = ["🐰", "🐧", "🦊"];
const racerNames: Triple[] = [
  ["Kelinci", "Rabbit", "兔子"], ["Pinguin", "Penguin", "企鵝"], ["Rubah", "Fox", "狐狸"],
];
const positions = ["First", "Second", "Third"];
const positionNames: Triple[] = [["Pertama", "First", "第一名"], ["Kedua", "Second", "第二名"], ["Ketiga", "Third", "第三名"]];
const sequences = [[0, 2], [1, 0, 2], [2, 1, 0]];
const balloons = ["red", "yellow", "blue"];
const gestures = ["↑", "↓", "↻"];
const lanes = [1, 2, 0];
const english = (word: string) => <b lang="en">{word}</b>;

function Picture({ mission, i }: { mission: Adventure; i: number }) {
  if (mission.id === 101) return <span aria-hidden="true" className={"ej-balloon " + balloons[i]}/>;
  let prop = mission.props?.[i] ?? mission.words[i];
  if (mission.id === 102) prop = racers[i];
  if (mission.id === 103) prop = gestures[i];
  if (mission.id === 104) prop = prop.repeat(i + 1);
  return <span aria-hidden="true" className={"ej-picture" + (mission.id === 104 ? " ej-count" : "")}>{prop}</span>;
}

export default function EnglishJuniorGame(props: Props) {
  return <Game key={props.grade + "-" + props.mission.id} {...props}/>;
}

function Game({ grade, mission, onComplete }: Props) {
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const [round, setRound] = useState(0);
  const [pictureOrders] = useState(() => grade === 1 ? lanes.map(() => acak(lanes)) : null);
  const [held, setHeld] = useState<number | null>(null);
  const [error, setError] = useState<"pick" | "source" | "place" | "sequence" | null>(null);
  const [solved, setSolved] = useState(false);
  const [steps, setSteps] = useState<number[]>([]);
  const [noVoice, setNoVoice] = useState(false);
  const finished = useRef(false);
  const game = useRef<HTMLElement>(null);
  const isRace = grade === 2;
  const ice = isRace && mission.id === 102;
  const robot = mission.id === 103;
  const route = sequences[round];
  const finishOrder = ice ? [2, 0, 1] : [0, 1, 2];
  const target = isRace ? finishOrder[round] : round;
  const word = mission.words[ice ? round : target];
  const meaning = (i: number) => tr(...mission.meanings[i]);
  const pictureName = (i: number) => ice ? tr(...racerNames[i]) : meaning(i);
  const next = () => {
    if (!solved || finished.current) return;
    if (round === 2) {
      finished.current = true;
      onComplete();
      return;
    }
    setRound(round + 1);
    setHeld(null);
    setSteps([]);
    setError(null);
    setSolved(false);
    setNoVoice(false);
    game.current?.focus({ preventScroll: true });
  };
  const win = () => {
    setError(null);
    setSolved(true);
    answerSound(true);
  };
  const pick = (i: number) => {
    if (solved) return;
    setHeld(i);
    setError(null);
  };
  const deliver = (i: number | null, position = round) => {
    if (solved) return;
    if (i === null) { setError("pick"); return; }
    if (i !== target || position !== round) {
      setError(i !== target ? "source" : "place");
      if (i !== target) setHeld(null);
      answerSound(false);
      return;
    }
    setHeld(null);
    win();
  };
  const run = () => {
    const wrong = route.findIndex((command, i) => steps[i] !== command);
    if (wrong < 0) { win(); return; }
    setSteps(steps.slice(0, wrong));
    setError("sequence");
    answerSound(false);
  };
  const listen = () => {
    const words = grade === 3 ? route.map(i => mission.words[i]).join(", ") : word;
    if (!("speechSynthesis" in window)) setNoVoice(true);
    else ucapkan(words, false, false, () => setNoVoice(true));
  };
  const drag = (e: DragEvent, i: number) => {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/x-olympic-picture", String(i));
    pick(i);
  };
  const drop = (e: DragEvent, position?: number) => {
    e.preventDefault();
    const value = e.dataTransfer.getData("text/x-olympic-picture");
    if (/^[012]$/.test(value)) deliver(Number(value), position);
  };
  const hint = () => {
    if (error === "pick") return isRace ? tr("Pilih peserta dulu, lalu ketuk podium.", "Pick a racer first, then tap the podium.", "先選一位選手，再點頒獎臺。") :
      tr("Ketuk gambarnya dulu, lalu ketuk keranjang.", "Tap a picture first, then tap the basket.", "先點一張圖片，再點籃子。");
    if (error === "place") return tr("Cari nomor podium", "Look for podium number", "找找這個名次的頒獎臺") + " " + (round + 1) + ".";
    if (error === "sequence") return tr("Mulai lagi dari kotak kosong. Kata berikutnya", "Keep going from the empty space. The next word is", "從空格繼續。下一個詞是") + " “" + mission.words[route[steps.length]] + "”.";
    if (ice) return tr("Lihat urutan finis. Pilih", "Look at the finish order. Pick", "看看抵達終點的順序，請選") + " " + pictureName(target) + ".";
    return tr(...mission.clues[target]) + " (" + meaning(target) + ")";
  };
  const placed = round + Number(solved);
  const destination = tr("Keranjang Bibi", "Bibi’s basket", "嗶嗶的籃子");
  const items = (pictureOrders?.[round] ?? lanes).map(i =>
    <button type="button" className={"ej-object" + (held === i ? " selected" : "")} key={i}
      disabled={solved} draggable={!solved} onDragStart={e => drag(e, i)}
      aria-label={pictureName(i)} aria-pressed={held === i} onClick={() => pick(i)}>
      <Picture mission={mission} i={i}/>
      {held === i && <span aria-hidden="true" className="ej-check">✓</span>}
    </button>);

  return <section className={"english-junior ej-grade-" + grade} tabIndex={-1} ref={game}>
    <header className="ej-instructions">
      <div className="ej-countline"><span>{tr("Ronde", "Round", "回合")} {round + 1} / 3</span>
        <span aria-hidden="true">{[0,1,2].map(i => <i key={i} className={i < placed ? "done" : i === round ? "current" : ""}/>)}</span>
      </div>
      <div className="ej-taskline">
        <h3>{grade === 1 ? <>{tr("Tangkap", "Catch", "抓住")} {english(word)}</> :
          isRace ? <>{ice ? tr("Berikan medali", "Award the medal", "頒發名次獎牌") : english(word)} · {english(positions[round])}</> :
          robot ? tr("Program tarian robot", "Program the robot dance", "為機器人編排舞步") : tr("Susun rute gambar", "Build the picture route", "排列圖卡路線")}</h3>
        <button className="ej-listen" type="button" onClick={listen} aria-label={tr("Dengarkan dalam bahasa Inggris", "Listen in English", "聽英文發音")}><SpeakerIcon/></button>
      </div>
      <p>{grade === 1 ? tr("Ketuk gambar yang cocok, lalu ketuk keranjang Bibi.", "Tap the matching picture, then tap Bibi’s basket.", "點選相符的圖片，再點嗶嗶的籃子。") :
        isRace ? tr("Lihat urutan finis. Ketuk peserta, lalu ketuk podiumnya.", "Look at the finish order. Tap the racer, then its podium.", "看看抵達終點的順序。點選選手，再點對應的頒獎臺。") :
        tr("Ikuti gambar dari kiri ke kanan. Ketuk kata Inggrisnya secara berurutan.", "Follow the pictures from left to right. Tap the English words in order.", "從左到右看圖，依序點選英文詞。")}</p>
      {noVoice && <small role="status">{tr("Suara Inggris belum tersedia di perangkat ini.", "English audio is unavailable on this device.", "此裝置目前無法播放英文語音。")}</small>}
    </header>

    {grade === 1 && <div className={"ej-field ej-meadow scene-" + mission.setting}>
      <div className="ej-finds">{items}</div>
      <button type="button" className={"ej-basket" + (held !== null ? " ready" : "")} disabled={solved}
        onDragOver={e => e.preventDefault()} onDrop={e => drop(e)} onClick={() => deliver(held)} aria-label={destination}>
        <span aria-hidden="true">🧺</span><b>{destination}</b>
        <span className="ej-stash" aria-hidden="true">{[0,1,2].map(i => <i key={i}>{i < placed ? <Picture mission={mission} i={i}/> : "·"}</i>)}</span>
      </button>
    </div>}

    {isRace && <div className="ej-field ej-rink">
      <div className="ej-finishstrip"><b>{tr("Urutan finis", "Finish order", "抵達順序")}</b>
        {finishOrder.map((i, place) => <span key={i} aria-label={(place + 1) + " " + pictureName(i)}>{place + 1}<Picture mission={mission} i={i}/></span>)}
      </div>
      <div className="ej-racers">{items}</div>
      <div className="ej-podium">{[1,0,2].map(n => <button type="button" className={"step-" + n + (n < placed ? " filled" : "")}
        key={n} disabled={solved || n < placed} aria-label={tr(...positionNames[n]) + " · " + (n + 1)}
        onDragOver={e => e.preventDefault()} onDrop={e => drop(e,n)} onClick={() => deliver(held,n)}>
        {n < placed && <Picture mission={mission} i={finishOrder[n]}/>}<strong>{n+1}</strong><small lang="en">{positions[n]}</small>
      </button>)}</div>
    </div>}

    {grade === 3 && <>
      <div className={"ej-field ej-route" + (robot ? " robot" : "") + (solved ? " complete" : "")}>
        <ol className="ej-signs">{route.map((command,i) => <li key={i} aria-label={(i+1) + ". " + meaning(command)}><Picture mission={mission} i={command}/></li>)}</ol>
        <div className="ej-route-track">
          <span className="ej-guide" aria-hidden="true">{robot ?
            route.reduceRight<ReactNode>((figure, command, i) =>
              <span className={"ej-motion-" + command} style={{ animationDelay: (i * 480) + "ms" }}>{figure}</span>, "🤖") : "🚂"}</span>
          <ol className="ej-program">{route.map((_,i) => <li key={i} className={steps[i] !== undefined ? "occupied" : ""}>{steps[i] !== undefined ? english(mission.words[steps[i]]) : i+1}</li>)}</ol>
        </div>
      </div>
      <div className="ej-controls">
        <div className="ej-words">{lanes.map(i => <button type="button" key={i} disabled={solved || steps.length === route.length}
          onClick={() => { setSteps([...steps,i]); setError(null); }}>{english(mission.words[i])}</button>)}</div>
        <div className="ej-command">
          <button type="button" disabled={!steps.length || solved} onClick={() => { setSteps(steps.slice(0,-1)); setError(null); }}>↶ {tr("Hapus terakhir", "Undo last", "撤銷上一步")}</button>
          <button type="button" className="ej-run" disabled={steps.length !== route.length || solved} onClick={run}>▶ {tr("Jalankan", "Run", "執行")}</button>
        </div>
      </div>
    </>}

    <footer className={"ej-feedback" + (solved ? " success" : "")}>
      <p aria-live="polite">{solved ? (round === 2 ? tr(...mission.ending) :
        grade === 1 ? tr("Masuk keranjang!", "Into the basket!", "放進籃子了！") :
        isRace ? tr("Tepat di podium!", "On the right podium!", "站對頒獎臺了！") :
        tr("Urutanmu berhasil!", "Your sequence worked!", "你的排列成功了！")) : error ? hint() :
        held === null ? "" : isRace ? tr("Sekarang ketuk podiumnya.", "Now tap the podium.", "現在點頒獎臺。") : tr("Sekarang ketuk keranjang.", "Now tap the basket.", "現在點籃子。")}</p>
      {solved && <button className="ej-next" onClick={next} type="button">{round < 2 ? tr("Lanjut", "Next", "下一回合") : tr("Selesaikan misi", "Finish mission", "完成任務")} →</button>}
    </footer>
  </section>;
}
