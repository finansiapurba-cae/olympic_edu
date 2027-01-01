import { useRef, useState } from "react";
import type { Adventure } from "../data/adventures";
import { editsFor, evidenceFor, sentencesFor, type EditRound, type EvidenceRound } from "../data/englishSeniorGames";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { acak } from "../lib/util";
import Cartoon from "./Cartoon";
import { answerSound } from "./AnswerSound";
import Ikon from "./Ikon";
import "./EnglishSeniorGame.css";

function useText() {
  return translate(useBahasa().bahasa);
}

function shuffled<T>(items: T[]) {
  const mixed = acak(items);
  if (mixed.length > 1 && mixed.every((item, i) => item === items[i])) mixed.push(mixed.shift()!);
  return mixed;
}

function SentenceBuilder({ tiles, number, solved, success, miss }: {
  tiles: string[]; number: number; solved: boolean; success: () => void; miss: () => void;
}) {
  const tr = useText();
  const [bank] = useState(() => shuffled(tiles));
  const [line, setLine] = useState<string[]>([]);
  const [needsHint, setNeedsHint] = useState(false);
  const [usedHint, setUsedHint] = useState(false);
  const instructions = [
    tr("Lagi ada kejadian apa? Ceritakan, yuk!", "Describe what is happening now.", "說說現在正在發生什麼事。"),
    tr("Dia bisa melakukan apa?", "Say what someone or something can do.", "說說誰或什麼能做這件事。"),
    tr("Susun kalimatnya. Pakai a atau an, ya?", "Build a sentence with a or an.", "用 a 或 an 拼成一句話。"),
  ];
  const grammarHint = [
    tr("Cari dulu siapa yang melakukan. Lalu is atau are, baru kata yang ujungnya -ing.", "Look for who or what, then is or are and an -ing verb.", "先找主詞，再找 is 或 are 和以 -ing 結尾的動詞。"),
    tr("Mulai dari siapa yang melakukan. Setelah can, kata kerjanya tidak berubah.", "Start with who or what. Use the base verb after can.", "先找主詞。can 後面接原形動詞。"),
    tr("Bendanya yang mana? Taruh a atau an di depan benda atau kata sifatnya.", "Find the thing being named. Put a or an before the noun or its adjective.", "先找出提到的物品，把 a 或 an 放在名詞或修飾它的形容詞前面。"),
  ];
  const firstMismatch = line.findIndex((word, i) => word !== tiles[i]);
  const prefixLength = firstMismatch === -1 ? line.length : firstMismatch;

  function check() {
    if (prefixLength === tiles.length) return success();
    miss();
    answerSound(false);
    setLine(tiles.slice(0, prefixLength));
    setNeedsHint(true);
  }

  return <div className="senior-task">
    <h3>{instructions[number]}</h3>
    {!solved && <p>{tr("Ketuk kata-katanya untuk menyusun kalimat. Salah taruh? Ketuk lagi, nanti balik sendiri.", "Tap tiles to write the sentence. Tap a tile in your sentence to put it back.", "點選詞塊排出句子。再點句子裡的詞塊就能把它放回去。")}</p>}
    <div className="senior-line" role="group" aria-label={tr("Kalimatmu", "Your sentence", "你的句子")}>
      {line.map((word, i) => <button type="button" key={word} lang="en" disabled={solved}
        onClick={() => setLine(line.filter((_, n) => n !== i))}>{word}</button>)}
      {!line.length && <span className="senior-placeholder">{tr("Kalimatmu", "Your sentence", "你的句子")}</span>}
    </div>
    {!solved && <>
      <div className="senior-tiles" role="group" aria-label={tr("Kepingan kata", "Word tiles", "詞塊")}>
        {bank.map(word => <button type="button" key={word} lang="en" disabled={line.includes(word)}
          onClick={() => setLine([...line, word])}>{word}</button>)}
      </div>
      {needsHint && <p className="senior-hint" role="status">{grammarHint[number]}</p>}
      <div className="senior-actions">
        <button className="senior-primary" type="button" disabled={line.length !== tiles.length} onClick={check}>
          {tr("Periksa kalimat", "Check sentence", "檢查句子")}
        </button>
        {line.length < tiles.length && <button className="senior-soft" type="button" onClick={() => {
          setLine(tiles.slice(0, prefixLength + 1)); setNeedsHint(true); setUsedHint(true); miss();
        }}>{tr("Bantu pasang satu", "Place one for me", "幫我放一塊")}</button>}
      </div>
    </>}
    {solved && <p className="senior-hint">{usedHint ? tr("Sekarang coba baca kalimatnya!", "Now read the sentence you built.", "現在讀讀看你拼好的句子。") : grammarHint[number]}</p>}
  </div>;
}

type RoundProps<T> = { item: T; solved: boolean; success: () => void; miss: () => void };

function CopyEditor({ item, solved, success, miss }: RoundProps<EditRound>) {
  const tr = useText();
  const [located, setLocated] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [eliminated, setEliminated] = useState<string[]>([]);
  const [forms] = useState(() => shuffled([item.correct, ...item.alternatives]));
  const grammar = {
    every: tr("Ini kebiasaan satu orang. Coba lihat ujung kata kerjanya.", "One person does this regularly. Check the verb ending.", "一個人經常做這件事，注意動詞的字尾。"),
    past: tr("Kejadiannya sudah lewat. Jadi, kata kerjanya berubah jadi apa?", "This happened in the past. Look for the past-tense verb.", "事情已經發生了，找出動詞的過去式。"),
    compare: tr("Kalau ada than, berarti lagi membandingkan. Cari kata yang pas.", "Than compares two things. Look for the comparative adjective.", "than 用來比較兩個東西，請找形容詞的比較級。"),
  }[item.grammar];
  return <div className="senior-task">
    <h3>{solved ? tr("Catatan yang sudah diperbaiki", "Your edited note", "你改好的筆記")
      : located ? tr("Pilih kata penggantinya.", "Choose a replacement.", "選出正確的替換詞。")
      : tr("Ada satu kata yang keliru. Yang mana, ya?", "Find the word that needs fixing.", "找出需要修改的一個詞。")}</h3>
    <div className="senior-draft" role="group" aria-label={tr("Catatan untuk disunting", "Note to edit", "待編輯的筆記")}>
      {item.draft.split(" ").map((word, i) => {
        const target = word === item.mistaken;
        return <button type="button" lang="en" key={i} disabled={solved || located}
          data-mark={target && located ? solved ? "correct" : "edit" : undefined}
          onClick={() => { setWrong(!target); if (target) return setLocated(true); miss(); answerSound(false); }}>
          {target && solved ? item.correct : word}
        </button>;
      })}
    </div>
    {(located || wrong) && <p className="senior-hint" role="status">{grammar}</p>}
    {located && !solved && <div className="senior-tiles" role="group" aria-label={tr("Pilihan kata", "Word choices", "替換詞")}>
      {forms.map(word => <button type="button" key={word} lang="en" disabled={eliminated.includes(word)}
        onClick={() => { if (word === item.correct) return success(); miss(); answerSound(false); setEliminated([...eliminated, word]); }}>{word}</button>)}
    </div>}
    {!solved && eliminated.length > 0 && <p role="status">{tr("Coba baca lagi pakai kata lain.", "Read it again with a different word.", "換一個詞，再讀一次。")}</p>}
  </div>;
}

function EvidenceBoard({ item, solved, success, miss }: RoundProps<EvidenceRound>) {
  const tr = useText();
  const [notes] = useState(() => shuffled([...item.evidence, ...item.otherNotes]));
  const [answers] = useState(() => shuffled([item.answer, ...item.alternatives]));
  const [picked, setPicked] = useState<string[]>([]);
  const [linked, setLinked] = useState(false);
  const [rethink, setRethink] = useState(false);
  const [tried, setTried] = useState<string[]>([]);
  const excluded = tried.length ? item.alternatives.indexOf(tried[tried.length-1]) : -1;
  const contradicts = item.exclusions?.[excluded];
  function connect() {
    const useful = picked.filter(note => item.evidence.includes(note));
    if (useful.length === 2) { setLinked(true); setRethink(false); }
    else { miss(); answerSound(false); setPicked(useful); setRethink(true); }
  }
  return <div className="senior-task">
    <h3 lang="en">{item.question}</h3>
    <p>{linked ? tr("Gabungkan dua petunjuk ini. Jadi, jawabannya apa?", "Put these two clues together. What can you conclude?", "把這兩條線索連起來，可以得出什麼結論？")
      : tr("Pilih dua catatan. Kalau digabung, ketemu jawabannya!", "Pick two notes that together answer the question.", "選出兩張能一起回答問題的線索卡。")}</p>
    <div className="senior-notes" role="group" aria-label={tr("Catatan petunjuk", "Clue cards", "線索卡")}>
      {(linked ? item.evidence : notes).map(note => <button key={note} type="button" lang="en" aria-pressed={picked.includes(note)}
        disabled={linked || (picked.length === 2 && !picked.includes(note))}
        onClick={() => setPicked(picked.includes(note) ? picked.filter(n => n !== note) : [...picked, note])}>
        <Ikon nama={picked.includes(note) ? "centang" : "buku"} />{note}
      </button>)}
    </div>
    {!linked && <div className="senior-actions">
      <button className="senior-primary" type="button" disabled={picked.length !== 2} onClick={connect}>
        {tr("Hubungkan petunjuk", "Connect clues", "連結線索")} · {picked.length}/2
      </button>
    </div>}
    {rethink && <p className="senior-hint" role="status">{tr("Cari catatan tentang benda atau tempat yang sama. Yang sudah cocok tetap terpilih, kok.", "Look for notes about the same object or place. Any matching clue stays selected.", "找找和同一件物品或地點有關的卡片。選對的線索會保留。")}</p>}
    {linked && <div className="senior-conclusions" role="group" aria-label={tr("Kesimpulan", "Conclusions", "結論")}>
      {(solved ? [item.answer] : answers).map(answer => <button type="button" lang="en" key={answer}
        disabled={solved || tried.includes(answer)} data-solved={solved}
        onClick={() => { if (answer === item.answer) return success(); miss(); answerSound(false); setTried([...tried, answer]); }}>{answer}</button>)}
    </div>}
    {!solved && contradicts && <p className="senior-hint" role="status">{tr("Petunjuk ini menyingkirkan pilihanmu.", "This clue rules out your choice.", "這條線索排除了你選的答案。")} <span lang="en">{contradicts}</span></p>}
    {solved && item.exclusions && <div className="senior-hint" role="status">
      <p>{tr("Dua pilihan lain bisa disingkirkan.", "You can rule out the other two choices.", "可以排除另外兩個選項。")}</p>
      <ul>{item.alternatives.map((option,i)=><li key={option}><s lang="en">{option}</s> <span lang="en">{item.exclusions?.[i]}</span></li>)}</ul>
    </div>}
    {!solved && !contradicts && tried.length > 0 && <p className="senior-hint" role="status">{tr("Cek dua-duanya, ya. Jawabanmu harus cocok dengan kedua petunjuk.", "Check both clues. Your answer needs to fit both.", "再看看兩條線索。你的答案必須和兩條都相符。")}</p>}
  </div>;
}

interface Props {
  grade: 4 | 5 | 6;
  mission: Adventure;
  /** 1 or 2; each level has its own three rounds */
  level: number;
  /** one finished round; `pertama` is true without a mistake or help */
  onRonde: (pertama: boolean) => void;
  onSelesai: (benar: number, dari: number) => void;
}

export default function EnglishSeniorGame({ grade, mission, level, onRonde, onSelesai }: Props) {
  const tr = useText();
  const [number, setNumber] = useState(0);
  const [solved, setSolved] = useState(false);
  const missed = useRef(false);
  const right = useRef(0);
  const nextButton = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const target = mission.words[number];
  const action = grade === 4 ? tr("Bengkel kalimat", "Sentence workshop", "句子工坊")
    : grade === 5 ? tr("Meja editor", "Editor's desk", "編輯工作臺")
    : tr("Papan penyelidikan", "Evidence board", "線索板");
  const miss = () => { missed.current = true; };
  const success = () => {
    answerSound(true);
    right.current += Number(!missed.current);
    onRonde(!missed.current);
    setSolved(true);
    requestAnimationFrame(() => nextButton.current?.focus({preventScroll: true}));
  };
  const next = () => {
    if (!solved) return;
    if (number === 2) {
      setSolved(false);
      onSelesai(right.current, 3);
      return;
    }
    missed.current = false;
    setNumber(number + 1);
    setSolved(false);
    requestAnimationFrame(() => heading.current?.focus({preventScroll: true}));
  };

  return <section className="bee-scroll senior-layar"><div className="senior-game lebar" data-grade={grade}>
    <aside className="senior-scene">
      <div className="senior-illustration">{mission.setting && <Cartoon film={mission} scene={number} seconds={2} win={solved} poster />}</div>
      <ol className="senior-route" aria-label={tr("Progres misi", "Mission progress", "任務進度")}>
        {mission.words.map((word, i) => <li key={word} lang="en" aria-current={i === number ? "step" : undefined}
          data-complete={i < number || (i === number && solved)}><span aria-hidden="true">{i < number || (i === number && solved) ? "✓" : i + 1}</span>{word}</li>)}
      </ol>
    </aside>
    <div className="senior-desk">
      <div className="senior-heading"><h2 tabIndex={-1} ref={heading}>{action}</h2><span>{number + 1} / 3</span></div>
      <div key={number}>
        {grade === 4 && <SentenceBuilder tiles={sentencesFor(mission.id, level)[number]} number={number} solved={solved} success={success} miss={miss} />}
        {grade === 5 && <CopyEditor item={editsFor(mission.id, level)[number]} solved={solved} success={success} miss={miss} />}
        {grade === 6 && <EvidenceBoard item={evidenceFor(mission.id, level)[number]} solved={solved} success={success} miss={miss} />}
      </div>
      {solved && <div className="senior-success">
        <p role="status"><Ikon nama="centang" /><span lang="en">{target}</span> · {tr("selesai", "complete", "完成")}</p>
        <button ref={nextButton} className="senior-primary" type="button" onClick={next}>{number === 2
          ? tr("Selesaikan misi", "Finish mission", "完成任務") : tr("Lanjut", "Next round", "下一回合")} <Ikon nama="maju" /></button>
      </div>}
    </div>
  </div></section>;
}
