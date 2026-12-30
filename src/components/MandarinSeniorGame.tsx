import { useEffect, useRef, useState } from "react";
import type { Adventure } from "../data/adventures";
import { mandarinCases, mandarinChats, mandarinSentences, type CaseRound, type ConversationRound, type MeaningLine, type TileRound } from "../data/mandarinSeniorGames";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { acak } from "../lib/util";
import { Pinyin } from "./Pinyin";
import { bisa, SpeakerIcon, ucapkan } from "./Suara";
import Ikon from "./Ikon";
import Lebah from "./Lebah";
import "./MandarinSeniorGame.css";

function useWords() { return translate(useBahasa().bahasa); }

const zhTileGoals: Record<number, string[]> = {
  7: ["介紹眼前的這顆植物種子。", "告訴朋友，種子剛冒出嫩芽。", "說明這棵樹在哪個季節開花。"],
  6: ["說說你喜愛清靜的早晨。", "告訴朋友，現在已經接近夜晚。", "說說你夜間閱讀的習慣。"],
  9: ["介紹遠方那座高高的山。", "說說你們正往蔚藍的海邊走。", "說明這條河水流過什麼地方。"],
  13: ["說明蜜蜂飛到哪朵花的裡面。", "告訴朋友你見到一隻蝴蝶。", "說說小瓢蟲爬到哪裡。"],
  17: ["說說你的碗裡裝了什麼。", "說明你用哪種餐具吃麵。", "說說她喜歡吃誰包的餃子。"],
};

function shuffle<T>(items: T[]) {
  const mixed = acak(items);
  if (mixed.length > 1 && mixed.every((item, i) => item === items[i])) mixed.push(mixed.shift()!);
  return mixed;
}

function Voice({ text }: { text: string }) {
  const { t } = useBahasa();
  const tr = useWords();
  const [failed, setFailed] = useState(false);
  return <div className="ms-voice">
    <button type="button" disabled={!bisa} onClick={() => {setFailed(false); ucapkan(text, false, true, () => setFailed(true));}}>
      <SpeakerIcon /> {tr("Dengarkan", "Listen", "聽一聽")}
    </button>
    {(!bisa || failed) && <small role="status">{t.tanpaSuara}</small>}
  </div>;
}

function Gloss({ line, show }: {line: MeaningLine; show: boolean}) {
  const { bahasa } = useBahasa();
  if (!show) return null;
  return <small className="ms-gloss" lang={bahasa === "id" ? "id" : "en"}>{bahasa === "id" ? line.id : line.en}</small>;
}

function LineMeaning({ line, all }: { line: MeaningLine; all: boolean }) {
  const tr = useWords();
  return all ? <Gloss line={line} show /> : <details className="ms-line-meaning">
    <summary aria-label={tr("Arti petunjuk: ", "Meaning of clue: ", "提示翻譯：") + line.text}>
      {tr("Lihat arti", "Show meaning", "查看翻譯")}
    </summary>
    <Gloss line={line} show />
  </details>;
}

function TileDesk({ data, zhGoal, readings, solved, success }: {
  data: TileRound; zhGoal: string; readings: boolean; solved: boolean; success: () => void;
}) {
  const tr = useWords();
  const [tiles] = useState(() => shuffle(data.tiles));
  const [sentence, setSentence] = useState<number[]>([]);
  const [hint, setHint] = useState(false);
  const orders = [data.tiles.map((_, i) => i), ...(data.alternate ? [data.alternate] : [])];
  const prefix = (order: number[]) => {
    const mistake = sentence.findIndex((tile, i) => tile !== order[i]);
    return mistake === -1 ? sentence.length : mistake;
  };
  const best = orders.reduce((a, b) => prefix(a) >= prefix(b) ? a : b);
  const keep = prefix(best);
  function check() {
    if (keep === data.tiles.length) return success();
    setSentence(best.slice(0, keep)); setHint(true);
  }
  return <div className="ms-task">
    <p>{tr("Susun kepingan Mandarin untuk menyampaikan pesan ini.", "Arrange the Mandarin tiles to express this message.", "排列詞塊，說出這個意思。")}</p>
    <h3>{tr(data.meaning[0], data.meaning[1], zhGoal)}</h3>
    <Voice text={data.meaning[2]} />
    <div className="ms-line" role="group" aria-label={tr("Kalimatmu", "Your sentence", "你的句子")}>
      {sentence.map(i => <button key={i} type="button" disabled={solved} data-zh={data.tiles[i].text}
        onClick={() => setSentence(sentence.filter(n => n !== i))}><Pinyin {...data.tiles[i]} show={readings} /></button>)}
      {!sentence.length && <span>{tr("Ketuk kepingan untuk mulai", "Tap a tile to begin", "點一個詞塊開始")}</span>}
      {solved && <span>。</span>}
    </div>
    {!solved && <>
      <div className="ms-bank" role="group" aria-label={tr("Kepingan kata", "Word tiles", "詞塊")}>
        {tiles.map(tile => { const index = data.tiles.indexOf(tile);
          return <button type="button" key={index} disabled={sentence.includes(index)} data-zh={tile.text}
            onClick={() => { setSentence([...sentence, index]); ucapkan(tile.text, false, true); }}><Pinyin {...tile} show={readings} /></button>;
        })}
      </div>
      <div className="ms-actions">
        <button type="button" className="ms-check" disabled={sentence.length !== tiles.length} onClick={check}>{tr("Periksa kalimat", "Check sentence", "檢查句子")}</button>
        {sentence.length < tiles.length && <button type="button" onClick={() => {setSentence(best.slice(0, keep + 1)); setHint(true);}}>
          {tr("Bantu satu keping", "Place one tile", "幫我放一塊")}
        </button>}
      </div>
      {hint && <p role="status" className="ms-tip">{tr("Bagian awal yang benar tetap di tempat. Dengarkan urutannya lalu lanjutkan.", "The correct beginning stays in place. Listen to the order and keep building.", "正確的開頭會保留。聽聽詞序，再接下去。")}</p>}
    </>}
  </div>;
}

function Conversation({ rounds, index, readings, meaning, solved, success }: {
  rounds: ConversationRound[]; index: number; readings: boolean; meaning: boolean; solved: boolean; success: () => void;
}) {
  const tr = useWords();
  const data = rounds[index];
  const [choices] = useState(() => shuffle(rounds.map(r => r.reply)));
  const [tried, setTried] = useState<string[]>([]);
  return <div className="ms-task">
    <h3>{tr(...data.situation)}</h3>
    <div className="ms-bubble"><Lebah ukuran={45}/><div><Pinyin {...data.partner} show={readings}/><LineMeaning line={data.partner} all={meaning}/></div></div>
    <Voice text={solved ? data.response.text : data.partner.text} />
    <p>{tr("Apa yang akan kamu katakan?", "What would you say?", "你會怎麼回答？")}</p>
    <div className="ms-replies">{(solved ? [data.reply] : choices).map(choice =>
      <button type="button" key={choice.text} data-zh={choice.text} disabled={solved || tried.includes(choice.text)}
        data-solved={solved} onClick={() => {
          ucapkan(choice.text, false, true);
          if (choice === data.reply) success(); else setTried([...tried, choice.text]);
        }}><Pinyin {...choice} show={readings}/><Gloss line={choice} show={meaning}/></button>)}</div>
    {!solved && tried.length > 0 && <p role="status" className="ms-tip">{tr("Baca situasinya sekali lagi. Pilih balasan yang memenuhi kebutuhanmu.", "Read the situation again. Choose the reply that meets your need.", "再看一次情境，選出最符合需要的回答。")}</p>}
    {solved && <div className="ms-bubble" role="status"><Lebah ukuran={45}/><div><Pinyin {...data.response} show={readings}/><Gloss line={data.response} show={meaning}/></div></div>}
  </div>;
}

function Detective({ cases, index, words, readings, meaning, solved, success }: {
  cases: CaseRound[]; index: number; words: string[]; readings: boolean; meaning: boolean; solved: boolean; success: () => void;
}) {
  const tr = useWords();
  const problem = cases[index];
  const [notes] = useState(() => shuffle([...problem.clues, cases[(index + 1) % 3].clues[0], cases[(index + 2) % 3].clues[0]]));
  const [choices] = useState(() => shuffle(words));
  const [picked, setPicked] = useState<MeaningLine[]>([]);
  const [linked, setLinked] = useState(false);
  const [rethink, setRethink] = useState(false);
  const [tried, setTried] = useState<string[]>([]);
  function check() {
    const fit = picked.filter(note => problem.clues.includes(note));
    if (fit.length === 2) { setLinked(true); setRethink(false); }
    else { setPicked(fit); setRethink(true); }
  }
  return <div className="ms-task">
    <h3>{tr(...problem.question)}</h3>
    <p>{linked ? tr("Apa jawaban dari kedua petunjuk ini?", "What do these two clues point to?", "根據這兩條線索，答案是什麼？")
      : tr("Ketuk dua catatan Mandarin yang bersama-sama menjawab pertanyaan.", "Tap two Mandarin notes that together solve the case.", "選出兩張能一起解開謎題的線索卡。")}</p>
    <div className="ms-notes">{(linked ? problem.clues : notes).map(note =>
      <div className="ms-clue" key={note.text}><button type="button" aria-pressed={picked.includes(note)} data-zh={note.text}
        disabled={linked || (picked.length === 2 && !picked.includes(note))}
        onClick={() => { if (!picked.includes(note)) ucapkan(note.text, false, true); setPicked(picked.includes(note) ? picked.filter(n => n !== note) : [...picked, note]); }}>
        <Ikon nama={picked.includes(note) ? "centang" : "buku"}/><span><Pinyin {...note} show={readings}/></span>
      </button><LineMeaning line={note} all={meaning}/></div>)}</div>
    {linked ? <>
      <Voice text={problem.clues.map(note => note.text).join("")}/>
      <div className="ms-answers">{(solved ? [problem.answer] : choices).map(word =>
        <button type="button" key={word} disabled={solved || tried.includes(word)} data-zh={word} data-solved={solved}
          onClick={() => { ucapkan(word, false, true); if (word === problem.answer) success(); else setTried([...tried, word]); }}>
          <Pinyin text={word} show={readings}/>
        </button>)}</div>
      {!solved && tried.length > 0 && <p className="ms-tip" role="status">{tr("Pilih kata yang cocok dengan kedua catatan.", "Choose a word that fits both notes.", "請選出符合兩條線索的詞。")}</p>}
    </> : <>
      <div className="ms-actions"><button type="button" className="ms-check" disabled={picked.length !== 2} onClick={check}>{tr("Hubungkan petunjuk", "Connect clues", "連結線索")} · {picked.length}/2</button></div>
      {rethink && <p className="ms-tip" role="status">{tr("Cari dua catatan tentang petunjuk yang sama. Pilihan yang cocok tetap terpilih.", "Find two notes about the same clue. A matching choice stays selected.", "找找指向同一條線索的兩張卡片。選對的會保留。")}</p>}
    </>}
  </div>;
}

type Props = { grade: 4 | 5 | 6; mission: Adventure; readings: boolean; onComplete: () => void };
export default function MandarinSeniorGame(props: Props) {
  return <MandarinMission key={props.grade + "-" + props.mission.id} {...props} />;
}
function MandarinMission({ grade, mission, readings, onComplete }: Props) {
  const tr = useWords();
  const [index, setIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [meaning, setMeaning] = useState(false);
  const reported = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const forward = useRef<HTMLButtonElement>(null);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  const success = () => { setSolved(true); requestAnimationFrame(() => forward.current?.focus({preventScroll: true})); };
  function next() {
    if (!solved) return;
    window.speechSynthesis?.cancel();
    if (index === 2) {
      if (!reported.current) { reported.current = true; onComplete(); }
      return;
    }
    setIndex(index + 1); setSolved(false);
    requestAnimationFrame(() => heading.current?.focus({preventScroll: true}));
  }
  const title = grade === 4 ? tr("Bengkel kalimat", "Sentence workshop", "拼句工坊")
    : grade === 5 ? tr("Panggung percakapan", "Conversation stage", "對話劇場")
    : tr("Detektif petunjuk", "Clue detective", "線索偵探");

  return <section className="mand-senior mandarin-senior" data-grade={grade}>
    <header className="ms-head"><div><h2 tabIndex={-1} ref={heading}>{title}</h2><div className="ms-progress" aria-label={tr("Ronde", "Round", "回合") + " " + (index + 1) + "/3"}>
      {mission.words.map((word, i) => <span key={word} aria-hidden="true" data-done={i < index || (i === index && solved)} data-active={i === index}>{i < index || (i === index && solved) ? "✓" : i + 1}</span>)}
    </div></div><Lebah ukuran={64}/></header>
    {grade !== 4 && <button type="button" className="ms-meaning" aria-pressed={meaning} onClick={() => setMeaning(!meaning)}>
      {meaning ? tr("Sembunyikan arti", "Hide meanings", "隱藏英文意思") : tr("Tampilkan arti", "Show meanings", "顯示英文意思")}
    </button>}
    <div key={index}>
      {grade === 4 && <TileDesk data={mandarinSentences[mission.id][index]} zhGoal={zhTileGoals[mission.id][index]}
        readings={readings} solved={solved} success={success}/>}
      {grade === 5 && <Conversation rounds={mandarinChats[mission.id]} index={index} readings={readings} meaning={meaning} solved={solved} success={success}/>}
      {grade === 6 && <Detective cases={mandarinCases[mission.id]} index={index} words={mission.words} readings={readings} meaning={meaning} solved={solved} success={success}/>}
    </div>
    {solved && <div className="ms-success"><p role="status"><Ikon nama="centang" /> <Pinyin text={mission.words[index]} show={readings}/> · {tr("selesai", "complete", "完成")}</p>
      <button type="button" className="ms-next" onClick={next} ref={forward}>{index === 2 ? tr("Selesaikan misi", "Finish mission", "完成任務") : tr("Lanjut", "Next round", "下一回合")} <Ikon nama="maju" /></button>
    </div>}
  </section>;
}
