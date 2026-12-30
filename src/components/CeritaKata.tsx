import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useBahasa } from "../i18n";
import { ceritaKata } from "../data/ceritaKata";
import ceritaPinyin from "../data/ceritaPinyin.json";
import { vocabulary } from "../data/bank/kosakata";
import { translate } from "../lib/bibi";
import { MADU, type Unit } from "../lib/jalur";
import { addReadings, readings } from "../lib/readings";
import { acak } from "../lib/util";
import { answerSound } from "./AnswerSound";
import Ikon from "./Ikon";
import Lebah, { IkonMadu } from "./Lebah";
import { Pinyin, PinyinSwitch } from "./Pinyin";
import { ReadingText } from "./ReadingPreference";
import { bacakan, bisa, SpeakerIcon } from "./Suara";
import "../pages/Theory.css";
import "./CeritaKata.css";

addReadings(ceritaPinyin);

const suku = (text: string) => text.match(/\p{Script=Han}/gu)?.length ?? 0;
/** "a{b}c" -> [a, b, c]; a line without a gap has only the first part. */
const potong = (line: string) => line.split(/[{}]/);

/** The last stop of a Chinese topic: a short story with the topic's five words left out. */
export default function CeritaKata({ unit, done, pinyin, toggle, onMap, onFinish, onNext }: {
  unit: Unit;
  /** already finished before, so there is no honey this time */
  done: boolean;
  pinyin: boolean;
  toggle: () => void;
  onMap: () => void;
  onFinish: () => void;
  onNext?: () => void;
}) {
  const { t, bahasa } = useBahasa();
  const tr = translate(bahasa);
  const kelas = unit.soal[0].kelas;
  const topik = vocabulary[kelas].findIndex(([id]) => id === unit.topik[0].id);
  const cerita = ceritaKata[kelas][topik];
  const kata = vocabulary[kelas][topik][3];
  /** the right word for each gap, in story order */
  const kunci = cerita.baris.map(([zh]) => potong(zh)[1]).filter(Boolean);

  const dialog = useRef<HTMLDialogElement>(null);
  const badan = useRef<HTMLDivElement>(null);
  const [bank, setBank] = useState(() => acak(kunci));
  const [isi, setIsi] = useState<(string | null)[]>(() => kunci.map(() => null));
  const [aktif, setAktif] = useState(0);
  const [pasti, setPasti] = useState<boolean[]>(() => kunci.map(() => false)); // checked and right
  const [petunjuk, setPetunjuk] = useState<boolean[]>(() => kunci.map(() => false));
  const [keliru, setKeliru] = useState<number[]>([]);
  const [arti, setArti] = useState(true);
  const [hadiah] = useState(!done);
  const [suara, setSuara] = useState<number | null>(null);
  const [gagal, setGagal] = useState(false);
  const berhenti = useRef<() => void>();
  const menang = pasti.every(Boolean);
  const penuh = isi.every(Boolean);

  useLayoutEffect(() => {
    const node = dialog.current!;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    node.showModal();
    return () => { node.close(); document.body.style.overflow = previous; };
  }, []);
  useEffect(() => () => berhenti.current?.(), []);
  useEffect(() => {
    if (menang) return void badan.current?.scrollTo({ top: 0 });
    badan.current?.querySelector(".story-line[data-active=true]")?.scrollIntoView({ block: "nearest" });
  }, [aktif, menang]);

  function taruh(word: string) {
    if (isi[aktif]) return;
    const next = isi.map((x, i) => i === aktif ? word : x);
    setIsi(next);
    setKeliru(k => k.filter(i => i !== aktif));
    // On to the next empty gap, starting again from the top.
    const kosong = next.map((x, i) => x ? -1 : i).filter(i => i >= 0);
    if (kosong.length) setAktif(kosong.find(i => i > aktif) ?? kosong[0]);
  }
  function ketuk(i: number) {
    if (pasti[i]) return;
    setIsi(xs => xs.map((x, n) => n === i ? null : x));
    setAktif(i);
  }
  function periksa() {
    const benar = isi.map((x, i) => x === kunci[i]);
    const salah = benar.flatMap((x, i) => x ? [] : [i]);
    setPasti(benar);
    answerSound(!salah.length);
    if (!salah.length) { setKeliru([]); return onFinish(); }
    // The wrong words go back, and their lines now show what the word means.
    setIsi(xs => xs.map((x, i) => benar[i] ? x : null));
    setKeliru(salah);
    setPetunjuk(p => p.map((x, i) => x || !benar[i]));
    setAktif(salah[0]);
  }
  function ulang() {
    berhenti.current?.();
    setBank(acak(kunci));
    setIsi(kunci.map(() => null));
    setPasti(kunci.map(() => false));
    setPetunjuk(kunci.map(() => false));
    setKeliru([]);
    setAktif(0);
    badan.current?.scrollTo({ top: 0 });
  }
  const polos = (line: string) => line.replace(/[{}]/g, "");
  function dengar(dari: number, sampai = dari + 1) {
    berhenti.current?.();
    setGagal(false);
    berhenti.current = bacakan(cerita.baris.slice(dari, sampai).map(([zh]) => polos(zh)),
      n => setSuara(n === null ? null : dari + n), () => setGagal(true));
  }
  const berputar = suara !== null;

  let gap = -1;
  const lines = cerita.baris.map((baris, n) => {
    const [awal, jawaban, akhir] = potong(baris[0]);
    // Punctuation right after the gap stays on the same line as the gap.
    const tanda = akhir?.match(/^[^\p{Script=Han}「]+/u)?.[0] ?? "";
    const i = jawaban ? ++gap : -1;
    const sounds = readings[polos(baris[0])]?.match(/\p{Script=Latin}+/gu) ?? [];
    const a = suku(awal), b = a + suku(jawaban ?? "");
    const [kiri, makna, kanan] = potong(baris[bahasa === "en" ? 2 : 1]);
    const tampilMakna = menang || pasti[i] || petunjuk[i];
    const word = i >= 0 ? isi[i] : null;
    const reading = kata.find(([w]) => w === word)?.[1];
    return <li key={n} className="story-line" data-active={!menang && i >= 0 && i === aktif} data-reading={suara === n}>
      <p className="story-zh" lang="zh-Hant">
        <Pinyin text={awal} show={pinyin} reading={sounds.slice(0, a).join(" ")} />
        {i >= 0 && <>
          <span className="story-keep"><button type="button" className="story-gap" data-filled={!!word} data-right={pasti[i]} data-wrong={keliru.includes(i)}
            disabled={pasti[i]} aria-current={!menang && i === aktif ? "true" : undefined} onClick={() => ketuk(i)}
            aria-label={word ? tr(`Kata ${i + 1}: ${word}. Ketuk untuk melepas`, `Word ${i + 1}: ${word}. Tap to take it out`, `第 ${i + 1} 格：${word}，點一下拿掉`)
              : tr(`Kata ${i + 1}, masih kosong`, `Word ${i + 1}, empty`, `第 ${i + 1} 格，空格`)}>
            {word ? <Pinyin text={word} show={pinyin} reading={reading} /> : i + 1}
          </button>{tanda}</span>
          <Pinyin text={akhir.slice(tanda.length)} show={pinyin} reading={sounds.slice(b).join(" ")} />
        </>}
      </p>
      {bahasa === "zh" ? petunjuk[i] && !pasti[i] && <p className="story-meaning">
          {tr("", "", "提示：讀作")}「<ReadingText value={kata.find(([w]) => w === jawaban)![1]} />」</p>
        : arti && <p className="story-meaning">{kiri}{i >= 0 && (tampilMakna ? <strong>{makna}</strong>
          : <span className="story-blank"><span className="sr-only">{tr("kata yang hilang", "missing word", "空格")}</span></span>)}{kanan}</p>}
      {menang && bisa && <button type="button" className="story-listen" data-no-tap onClick={() => dengar(n)}
        aria-label={tr(`Dengarkan kalimat ${n + 1}`, `Listen to line ${n + 1}`, `聽第 ${n + 1} 句`)}><SpeakerIcon /></button>}
    </li>;
  });

  return <dialog ref={dialog} className="theory story-fill" aria-labelledby="story-heading"
    onCancel={event => { event.preventDefault(); onMap(); }}>
    <div className="lab-heading">
      <div>
        <small>{tr("Cerita", "Story", "故事")} · {unit.topik[0][bahasa]}</small>
        <h2 id="story-heading">{cerita.judul[bahasa === "zh" ? 0 : bahasa === "id" ? 1 : 2]}</h2>
      </div>
      <button type="button" aria-label={tr("Kembali ke peta", "Back to map", "回到地圖")} onClick={onMap}><Ikon nama="silang" tebal={3} /></button>
    </div>
    <div className="story-body" ref={badan}>
      <div className="story-cover">
        <Lebah ukuran={72} />
        <span className="story-art" aria-hidden="true">{cerita.gambar}</span>
        {bahasa !== "zh" && <b lang="zh-Hant"><Pinyin text={cerita.judul[0]} show={pinyin} /></b>}
      </div>
      {menang ? <div className="lab-victory" role="status">
        <span className="story-cheer" aria-hidden="true">🎉</span>
        <div><b>{tr("Ceritanya lengkap!", "The story is complete!", "故事完成了！")}</b>
          <p>{hadiah ? <span className="story-honey"><IkonMadu className="h-5 w-5" />+{MADU.cerita} {t.jalurMadu}</span>
            : tr("Semua katanya tepat lagi.", "You got every word right again.", "這次又全部答對了。")}</p></div>
        {bisa && <button type="button" className="lab-main" data-no-tap
          onClick={() => berputar ? berhenti.current?.() : dengar(0, cerita.baris.length)}>
          {berputar ? tr("Berhenti", "Stop", "停止") : tr("Dengarkan cerita", "Hear the story", "聽故事")}</button>}
        {gagal && <small role="status">{t.tanpaSuara}</small>}
      </div> : <p className="story-help">{tr("Baca ceritanya, lalu ketuk kata yang cocok untuk tempat kosong.",
        "Read the story and tap the word that fits each gap.", "讀故事，點選適合空格的詞語。")}</p>}
      <div className="story-tools">
        <PinyinSwitch active={pinyin} toggle={toggle} />
        {bahasa !== "zh" && <button type="button" className="story-toggle" aria-pressed={arti} onClick={() => setArti(!arti)}>
          {arti ? tr("Tutup arti", "Hide meaning", "") : tr("Lihat arti", "Show meaning", "")}</button>}
      </div>
      <ol className="story-lines">{lines}</ol>
    </div>
    <div className="story-dock">
      {menang ? <div className="story-actions">
        <button type="button" className="lab-soft" onClick={ulang}>{tr("Main lagi", "Play again", "再玩一次")}</button>
        <button type="button" className="lab-main" onClick={onNext ?? onMap}>
          {onNext ? tr("Topik berikutnya", "Next topic", "下一個主題") : tr("Lihat peta", "View map", "查看地圖")}<Ikon nama="maju" tebal={3} /></button>
      </div> : <>
        {keliru.length > 0 && <p className="story-try" role="status">{tr(
          `${kunci.length - keliru.length} dari ${kunci.length} sudah tepat. Coba lagi yang masih kosong, ya!`,
          `${kunci.length - keliru.length} of ${kunci.length} are right. Try the empty ones again!`,
          `${kunci.length} 個詞答對了 ${kunci.length - keliru.length} 個，再試試空著的格子！`)}</p>}
        <div className="story-bank" role="group" aria-label={tr("Pilihan kata", "Word choices", "詞語選項")}>
          {bank.map(word => <button key={word} type="button" lang="zh-Hant" disabled={isi.includes(word)} onClick={() => taruh(word)}>
            <Pinyin text={word} show={pinyin} reading={kata.find(([w]) => w === word)![1]} /></button>)}
        </div>
        <div className="story-actions">
          <button type="button" className="lab-soft" disabled={petunjuk[aktif] || !!isi[aktif]}
            onClick={() => { setArti(true); setPetunjuk(p => p.map((x, i) => x || i === aktif)); }}>{tr("Petunjuk", "Hint", "提示")}</button>
          <button type="button" className="lab-main" disabled={!penuh} onClick={periksa}>{t.pljPeriksa}</button>
        </div>
      </>}
    </div>
  </dialog>;
}
