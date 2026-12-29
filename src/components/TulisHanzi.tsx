import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import HanziWriter from "hanzi-writer";
import { useBahasa } from "../i18n";
import { vocabulary } from "../data/bank/kosakata";
import { translate } from "../lib/bibi";
import { KATA_TULIS, MADU, kataTulis, type Unit } from "../lib/jalur";
import { useResource } from "../lib/loading";
import { answerSound } from "./AnswerSound";
import Ikon from "./Ikon";
import Lebah, { IkonMadu } from "./Lebah";
import { ReadingText } from "./ReadingPreference";
import { LoadPanel } from "./Recovery";
import { SpeakerIcon, bisa, ucapkan } from "./Suara";
import "../pages/Theory.css";
import "./TulisHanzi.css";

type Goresan = Record<string, { strokes: string[]; medians: number[][][] }>;
const berkas = import.meta.glob<{ default: Goresan }>("../data/goresan/*.json");
const TINTA = "#2c7a3a";

type Pesan = "mulai" | "salah" | "terbalik" | "contoh";

/** One character to trace, stroke by stroke. Remounted for every character. */
function Papan({ huruf, data, contoh, onPesan, onContohSelesai, onSelesai }: {
  huruf: string;
  data: Goresan;
  /** the demonstration is playing */
  contoh: boolean;
  onPesan: (p: Pesan) => void;
  onContohSelesai: () => void;
  onSelesai: () => void;
}) {
  const papan = useRef<HTMLDivElement>(null);
  const pena = useRef<HanziWriter>();
  /** strokes already drawn, so a demonstration doesn't undo them */
  const goresan = useRef(0);
  const kabar = useRef({ onPesan, onContohSelesai, onSelesai });
  kabar.current = { onPesan, onContohSelesai, onSelesai };

  const latih = useCallback(() => {
    void pena.current?.quiz({
      quizStartStrokeNum: goresan.current,
      onMistake: s => kabar.current.onPesan(s.isBackwards ? "terbalik" : "salah"),
      onCorrectStroke: s => { goresan.current = s.strokeNum + 1; kabar.current.onPesan("mulai"); },
      onComplete: () => kabar.current.onSelesai(),
    });
  }, []);

  useLayoutEffect(() => {
    const node = papan.current!;
    const ukuran = () => ({ width: node.clientWidth, height: node.clientHeight, padding: node.clientWidth * .06 });
    const writer = HanziWriter.create(node, huruf, {
      ...ukuran(),
      charDataLoader: () => data[huruf],
      showCharacter: false,
      strokeColor: TINTA, outlineColor: "#dce6cd", drawingColor: TINTA, highlightColor: "#f0b429", highlightCompleteColor: "#58b368",
      drawingWidth: 22, strokeAnimationSpeed: 1.3, delayBetweenStrokes: 220,
      leniency: 1.25, showHintAfterMisses: 2,
    });
    pena.current = writer;
    goresan.current = 0;
    latih();
    const amati = new ResizeObserver(() => { if (node.clientWidth) writer.updateDimensions(ukuran()); });
    amati.observe(node);
    return () => { amati.disconnect(); writer.cancelQuiz(); pena.current = undefined; node.querySelector("svg")?.remove(); };
  }, [huruf, data, latih]);

  useEffect(() => {
    const writer = pena.current;
    if (!contoh || !writer) return;
    let batal = false, jeda = 0;
    writer.cancelQuiz();
    void writer.animateCharacter().then(() => {
      if (batal) return;
      jeda = window.setTimeout(() => { latih(); kabar.current.onContohSelesai(); }, 700);
    });
    return () => { batal = true; window.clearTimeout(jeda); };
  }, [contoh, latih]);

  return <div ref={papan} className="write-board" />;
}

/** Writing practice for a Chinese topic: three of its five words, a different three each time. */
export default function TulisHanzi({ unit, kali, pinyin, onMap, onFinish }: {
  unit: Unit;
  /** how many times this stop was finished before */
  kali: number;
  pinyin: boolean;
  onMap: () => void;
  onFinish: () => void;
}) {
  const { t, bahasa } = useBahasa();
  const tr = translate(bahasa);
  const kelas = unit.soal[0].kelas;
  const muat = useCallback(() => berkas[`../data/goresan/${kelas}.json`]().then(m => m.default), [kelas]);
  const { value: data, error, retry } = useResource(muat);

  const dialog = useRef<HTMLDialogElement>(null);
  const [putaran, setPutaran] = useState(kali);
  const [ke, setKe] = useState(0);
  const [huruf, setHuruf] = useState(0);
  const [pesan, setPesan] = useState<Pesan>("mulai");
  /** the whole word is written */
  const [jadi, setJadi] = useState(false);
  const [menang, setMenang] = useState(false);
  const [hadiah, setHadiah] = useState(false);
  const jeda = useRef(0);
  const diam = useRef<() => void>();

  const daftar = kataTulis(vocabulary[kelas].find(([id]) => id === unit.topik[0].id)![3], putaran);
  const [kata, bacaan, arti, artiInggris] = daftar[ke];
  const makna = bahasa === "en" ? artiInggris : arti;
  const semua = [...kata];

  useLayoutEffect(() => {
    const node = dialog.current!;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    node.showModal();
    return () => { node.close(); document.body.style.overflow = previous; };
  }, []);
  useEffect(() => () => { window.clearTimeout(jeda.current); diam.current?.(); }, []);

  const ucap = (text: string) => { diam.current = ucapkan(text, false, true); };
  function hurufSelesai() {
    answerSound(true);
    setPesan("mulai");
    // Leave the finished character on the board for a moment.
    if (huruf < semua.length - 1) jeda.current = window.setTimeout(() => setHuruf(huruf + 1), 900);
    else { setJadi(true); jeda.current = window.setTimeout(() => ucap(kata), 500); }
  }
  function lanjut() {
    window.clearTimeout(jeda.current);
    if (ke === daftar.length - 1) {
      setHadiah(putaran === 0);
      setMenang(true);
      return onFinish();
    }
    setKe(ke + 1);
    setHuruf(0);
    setJadi(false);
  }
  function kataLain() {
    setPutaran(putaran + 1);
    setKe(0);
    setHuruf(0);
    setJadi(false);
    setMenang(false);
  }

  const judul = tr("Tulis Hanzi", "Write characters", "寫字");
  const dengar = (text: string) => bisa && <button type="button" className="write-listen" data-no-tap onClick={() => ucap(text)}
    aria-label={tr(`Dengarkan ${text}`, `Listen to ${text}`, `聽「${text}」`)}><SpeakerIcon /></button>;
  const petunjuk = jadi ? tr("Bagus! Kata ini sudah lengkap.", "Well done! The word is complete.", "太棒了！這個詞寫好了。")
    : pesan === "contoh" ? tr("Lihat urutan goresannya, ya.", "Watch the order of the strokes.", "看看筆畫的順序。")
    : pesan === "terbalik" ? tr("Tempatnya sudah pas. Coba mulai dari ujung satunya.", "Right place! Now start from the other end.", "位置對了！從另一頭開始寫。")
    : pesan === "salah" ? tr("Hampir! Coba goresan itu sekali lagi.", "Almost! Try that stroke once more.", "差一點！這一筆再試一次。")
    : (semua.length > 1 ? tr(`Huruf ${huruf + 1} dari ${semua.length}. `, `Character ${huruf + 1} of ${semua.length}. `, `第 ${huruf + 1} 個字，共 ${semua.length} 個。`) : "")
      + tr("Tulis satu goresan demi satu goresan.", "Draw one stroke at a time.", "一次寫一筆。");

  return <dialog ref={dialog} className="theory write-hanzi" aria-labelledby="write-heading"
    onCancel={event => { event.preventDefault(); onMap(); }}>
    <div className="write-heading">
      <div>
        <p className="write-step">{menang ? judul : tr(`Tulis Hanzi, ${ke + 1} dari ${KATA_TULIS}`, `Write characters, ${ke + 1} of ${KATA_TULIS}`, `寫字，第 ${ke + 1} 個，共 ${KATA_TULIS} 個`)}
          {bahasa !== "zh" && <span lang="zh-Hant"> 寫字</span>}</p>
        <h2 id="write-heading">{menang ? tr("Semua kata sudah kamu tulis!", "You wrote every word!", "全部寫完了！")
          : tr(`Tulis “${makna}”`, `Write “${makna}”`, `寫「${kata}」`)}</h2>
        {!menang && <p className="write-word">{bahasa !== "zh" && <b lang="zh-Hant">{kata}</b>}
          {pinyin && <span><ReadingText value={bacaan} /></span>}{dengar(kata)}</p>}
      </div>
      <button type="button" className="write-close" aria-label={tr("Kembali ke peta", "Back to map", "回到地圖")} onClick={onMap}><Ikon nama="silang" className="h-7 w-7" tebal={3} /></button>
    </div>
    {menang ? <>
      <div className="lab-victory" role="status">
        <Lebah ukuran={72} />
        <div><b>{tr("Tulisanmu rapi!", "Lovely writing!", "寫得真漂亮！")}</b>
          <p>{hadiah ? <span className="write-honey"><IkonMadu className="h-5 w-5" />+{MADU.tulis} {t.jalurMadu}</span>
            : tr("Tanganmu makin hafal.", "Your hand remembers more each time.", "越寫越熟練了。")}</p></div>
      </div>
      <ul className="write-list">{daftar.map(([w, sound, id, en]) => <li key={w}>
        <b lang="zh-Hant">{w}</b>
        <span>{pinyin && <strong><ReadingText value={sound} /></strong>}{bahasa !== "zh" && <small>{bahasa === "en" ? en : id}</small>}</span>
        {dengar(w)}</li>)}</ul>
      <button type="button" className="write-main" onClick={onMap}>{tr("Lihat peta", "Back to map", "回到地圖")}</button>
      <button type="button" className="write-soft" onClick={kataLain}>{tr("Tulis kata lain", "Write more words", "寫其他詞語")}</button>
    </> : <>
      {data ? <Papan key={putaran + "-" + ke + "-" + huruf} huruf={semua[huruf]} data={data} contoh={pesan === "contoh"}
        onPesan={setPesan} onContohSelesai={() => setPesan("mulai")} onSelesai={hurufSelesai} />
        : <div className="write-board"><LoadPanel error={error} retry={retry} /></div>}
      <p className="write-hint" role="status" data-try={!jadi && (pesan === "salah" || pesan === "terbalik")}>{petunjuk}</p>
      {jadi ? <button type="button" className="write-main" onClick={lanjut}>
          {ke === daftar.length - 1 ? tr("Selesai", "Finish", "完成") : tr("Kata berikutnya", "Next word", "下一個詞")}</button>
        : <button type="button" className="write-soft" disabled={!data || pesan === "contoh"} onClick={() => setPesan("contoh")}>
          {tr("Beri contoh", "Show me", "示範")}{bahasa !== "zh" && <span lang="zh-Hant">示範</span>}</button>}
    </>}
  </dialog>;
}
