import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { scienceTopics } from "../data/bank/science";
import { scienceIdeas } from "../data/bank/science/ideas";
import { vocabulary } from "../data/bank/kosakata";
import { chineseIdeas, englishLabs } from "../data/theoryLanguage";
import { mathModels, type Diagram } from "../data/theoryMath";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { mathTip } from "../lib/bibiTips";
import { isSains } from "../lib/mapel";
import { bintangDari, catatLain, type HasilPermainan } from "../lib/permainan";
import { acak } from "../lib/util";
import type { Kelas, Mapel } from "../types";
import { answerSound } from "./AnswerSound";
import Ikon from "./Ikon";
import Lebah from "./Lebah";
import { HasilGame, Percikan, useGame, useSesiGame } from "./Permainan";
import { Pinyin, PinyinSwitch } from "./Pinyin";
import { useReadingPreference } from "./ReadingPreference";
import { SpeakerIcon, ucapkan } from "./Suara";
import TetesMadu from "./TetesMadu";
import TheoryDiagram from "./TheoryDiagram";
import "../pages/Theory.css";

const BANYAK = 3;
/** The topic "Numbers" is about counting, so its challenge counts instead of adding. */
type Hitung = { hitung: "jumlah" | "sesudah" | "sebelum"; n: number };
/** `kunci` picks the example of the topic; `pilihan` are the options in display order. */
type Butir = { kunci: number; pilihan: number[]; hitung?: Hitung };

function siapkan(subject: Mapel, topic: string, grade: Kelas): Butir[] {
  if (subject === "mtk" && topic === "Numbers") {
    const n = acak([4, 5, 6, 7, 8, 9]);
    const dekat = (x: number) => acak([x, x - 1, x + 1]);
    return [
      { kunci: n[0], pilihan: dekat(n[0]), hitung: { hitung: "jumlah", n: n[0] } },
      { kunci: n[1] + 1, pilihan: dekat(n[1] + 1), hitung: { hitung: "sesudah", n: n[1] } },
      { kunci: n[2] - 1, pilihan: dekat(n[2] - 1), hitung: { hitung: "sebelum", n: n[2] } },
    ];
  }
  if (subject === "eng") return acak([...englishLabs[topic].lines.keys()]).slice(0, BANYAK).map((kunci) => {
    const kata = [...englishLabs[topic].lines[kunci].split(" ").slice(1).keys()];
    const campur = acak(kata);
    if (campur.every((x, i) => x === i)) campur.push(campur.shift()!);
    return { kunci, pilihan: campur };
  });
  const nilai = (i: number) => subject === "mtk" ? String(mathModels[topic].example(i + 1)[1])
    : subject === "zh" ? vocabulary[grade].find(([, name]) => name === topic)![3][i][0] : String(i);
  return acak([0, 1, 2, 3, 4]).slice(0, BANYAK).map((kunci) => {
    // Two examples can share an answer. Only offer options that differ.
    const lain = acak([0, 1, 2, 3, 4]).filter((i, _, semua) => i !== kunci && nilai(i) !== nilai(kunci) && semua.find((x) => nilai(x) === nilai(i)) === i);
    return { kunci, pilihan: acak([kunci, ...lain.slice(0, 2)]) };
  });
}

/** Tantangan singkat: three picture questions about exactly this topic. */
export default function Tantangan() {
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const { grade, subject, unit, update, buka } = useGame();
  const topic = unit!.topik[0].en;
  const { mulai, selesai, badge } = useSesiGame("try");
  const { shown: pinyin, toggle } = useReadingPreference();
  const [soal, setSoal] = useState(() => siapkan(subject, topic, grade));
  const [i, setI] = useState(0);
  const [salah, setSalah] = useState<number[]>([]);
  const [susun, setSusun] = useState<number[]>([]);
  const [benar, setBenar] = useState(false);
  const [petunjuk, setPetunjuk] = useState(false);
  const [meleset, setMeleset] = useState(false);
  const [tepat, setTepat] = useState(0);
  const [hasil, setHasil] = useState<HasilPermainan>();
  const lanjutRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (benar) lanjutRef.current?.focus({ preventScroll: true }); }, [benar]);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const eng = subject === "eng", zh = subject === "zh", sains = isSains(subject);
  const b = soal[i];
  const kata = useMemo(() => (zh ? vocabulary[grade].find(([, name]) => name === topic)![3] : []), [zh, grade, topic]);
  const konsep = sains ? scienceTopics(subject, grade).find((x) => x.name.en === topic)!.concepts : [];
  const [gambar, ...tokens] = eng ? englishLabs[topic].lines[b.kunci].split(" ") : [];
  const contoh = subject === "mtk" && !b.hitung ? mathModels[topic].example(b.kunci + 1) : undefined;
  const ide = (sains ? scienceIdeas[topic] : eng ? englishLabs[topic].idea : zh ? chineseIdeas[topic] : mathModels[topic].idea)[bahasa];

  function reset(n: number) {
    setI(n); setSalah([]); setSusun([]); setBenar(false); setPetunjuk(false); setMeleset(false);
  }
  function pilih(x: number) {
    if (benar) return;
    const cocok = eng ? tokens[x] === tokens[susun.length] : x === b.kunci;
    if (!cocok) {
      answerSound(false);
      setMeleset(true); setPetunjuk(true);
      return setSalah(eng ? [x] : [...salah, x]);
    }
    if (eng) {
      setSalah([]);
      setSusun([...susun, x]);
      if (susun.length + 1 < tokens.length) return;
    }
    answerSound(true);
    setBenar(true);
    setTepat(tepat + Number(!meleset));
    update((p) => catatLain(p, grade, subject, "mudah", !meleset));
    if (eng) ucapkan(tokens.join(" "), false, false);
    if (zh) ucapkan(kata[b.kunci][0], false, true);
  }
  function lanjut() {
    if (i < soal.length - 1) return reset(i + 1);
    update((p) => (p.theoryStars?.[unit!.id] ? p : { ...p, theoryStars: { ...p.theoryStars, [unit!.id]: true } }));
    setHasil(selesai({ kunci: unit!.id, benar: tepat, dijawab: soal.length, bintang: bintangDari(tepat, soal.length) }));
  }
  function ulangi() {
    mulai(); setSoal(siapkan(subject, topic, grade)); setTepat(0); setHasil(undefined); reset(0);
  }

  if (hasil) return <HasilGame hasil={hasil} badge={badge}
    judul={tepat === soal.length ? tr("Sempurna!", "Perfect!", "太完美了！") : tr("Tantangan selesai!", "Challenge complete!", "挑戰完成！")}
    isi={tr(`${tepat} dari ${soal.length} benar di percobaan pertama.`, `${tepat} of ${soal.length} right on the first try.`, `${soal.length} 題中有 ${tepat} 題一次就答對。`)}
    terbaik={tr(`${hasil.terbaik} dari ${soal.length}`, `${hasil.terbaik} of ${soal.length}`, `${hasil.terbaik}／${soal.length}`)}
    utama={tepat < soal.length ? { label: tr("Main lagi", "Play again", "再玩一次"), onClick: ulangi } : { label: tr("Lomba lawan Bibi", "Race Bibi", "和 Bibi 比賽"), onClick: () => buka("race", unit) }}
    kedua={tepat < soal.length ? undefined : { label: tr("Main lagi", "Play again", "再玩一次"), onClick: ulangi }} />;

  const label = (x: number): ReactNode => b.hitung ? x : eng ? tokens[x] : sains ? konsep[x].term[bahasa]
    : zh ? <Pinyin text={kata[x][0]} reading={kata[x][1]} show={pinyin} /> : mathModels[topic].example(x + 1)[1];
  const tetes = (n: number): Diagram => ["honey", n];
  const perintah = b.hitung ? { jumlah: tr("Ada berapa tetes madu? Ketuk sambil menghitung.", "How many drops of honey? Tap them as you count.", "有幾滴蜂蜜？邊點邊數。"),
    sesudah: tr(`Angka berapa setelah ${b.hitung.n}?`, `What number comes after ${b.hitung.n}?`, `${b.hitung.n} 的下一個數是多少？`),
    sebelum: tr(`Angka berapa sebelum ${b.hitung.n}?`, `What number comes before ${b.hitung.n}?`, `${b.hitung.n} 的前一個數是多少？`) }[b.hitung.hitung]
    : eng ? tr("Ketuk kata-katanya, susun jadi kalimat!", "Tap the words in sentence order.", "依順序點選單字，組成句子。")
    : zh ? tr("Isi yang kosong!", "Fill in the missing word.", "找出空格中的詞。")
    : sains ? tr("Apa namanya?", "What is it called?", "它叫什麼？") : tr("Berapa hasilnya?", "What is the answer?", "答案是多少？");
  const isiPetunjuk = b.hitung ? b.hitung.hitung === "jumlah" ? tr("Ketuk setiap tetes satu kali. Angka terakhir adalah jumlahnya.", "Tap each drop once. The last number is the total.", "每滴點一次，最後的數字就是總數。")
      : b.hitung.hitung === "sesudah" ? tr("Hitung maju satu langkah.", "Count one step forward.", "往後數一個。") : tr("Hitung mundur satu langkah.", "Count one step back.", "往前倒數一個。")
    : eng ? tr("Dengarkan kalimatnya dulu.", "Listen to the sentence first.", "先聽聽這個句子。") : zh ? kata[b.kunci][bahasa === "id" ? 2 : 3]
    : sains ? konsep[b.kunci].emoji : mathTip(topic, bahasa);
  return <>
    <div className="bee-scroll tantangan" key={i}>
      <div className="growth-dots" role="img" aria-label={tr(`Soal ${i + 1} dari ${soal.length}`, `Question ${i + 1} of ${soal.length}`, `第 ${i + 1} 題，共 ${soal.length} 題`)}>{soal.map((_, n) => <i key={n} className={n < i || (n === i && benar) ? "filled" : ""} />)}</div>
      {!b.hitung && <div className="lab-explain"><Lebah ukuran={58} /><p>{zh ? ide.split(/(\p{Script=Han}+)/u).map((x, n) => n % 2 ? <Pinyin key={n} text={x} show={pinyin} /> : x) : ide}</p>
        {zh && <PinyinSwitch active={pinyin} toggle={toggle} />}</div>}
      <div className="tantangan-papan">
        {b.hitung ? <>
          {b.hitung.hitung === "jumlah" ? <TetesMadu data={tetes(b.hitung.n)} />
            : <div className="deret-angka" aria-hidden="true">{[b.hitung.n - 1, b.hitung.n, b.hitung.n + 1].map((x) =>
              <span key={x} data-kosong={x === b.kunci && !benar || undefined}>{x === b.kunci && !benar ? "?" : Math.abs(x - b.hitung!.n) === 1 && x !== b.kunci ? "·" : x}</span>)}</div>}
        </> : contoh ? <div className="lab-numbers">
          {typeof contoh[2] === "string" ? <div className="lab-formula">{contoh[2]}</div> : contoh[2][0] === "honey" ? <TetesMadu data={contoh[2]} /> : <TheoryDiagram data={contoh[2]} />}
          <p>{contoh[0]} {/[≈→…]$/.test(contoh[0]) ? "" : "="} <strong>{benar ? contoh[1] : "?"}</strong></p>
        </div> : sains ? <div className="lab-sentence lab-concept">
          <div className="lab-picture" aria-hidden="true">{benar || petunjuk ? konsep[b.kunci].emoji : "❓"}</div>
          {benar && <b>{konsep[b.kunci].term[bahasa]}</b>}<span>{konsep[b.kunci].clue[bahasa]}</span>
        </div> : <div className="lab-sentence">
          {eng && <div className="lab-picture" aria-hidden="true">{gambar}</div>}
          {eng ? <span className="lab-slots" lang="en">{tokens.map((_, n) => <span key={n} className={susun[n] === undefined ? "empty" : ""}>{susun[n] === undefined ? "···" : tokens[susun[n]]}</span>)}</span>
            : <><small>{kata[b.kunci][bahasa === "id" ? 2 : 3]}</small><Pinyin text={benar ? kata[b.kunci][4].replace("＿", kata[b.kunci][0]) : kata[b.kunci][4]} show={pinyin} /></>}
        </div>}
        {eng && <button type="button" className="bee-speak" data-no-tap aria-label={tr("Dengarkan", "Listen", "聆聽")} onClick={() => ucapkan(tokens.join(" "), false, false)}><SpeakerIcon /></button>}
        {benar && <Percikan />}
      </div>
      <p className="tantangan-perintah" id="tantangan-perintah">{perintah}</p>
      <div className={"lab-choices" + (eng ? " kata" : "")} role="group" aria-labelledby="tantangan-perintah">
        {b.pilihan.map((x) => <button key={x} type="button" className={"lab-option" + (benar && !eng && x === b.kunci ? " tepat" : "")} data-wrong={salah.includes(x)}
          disabled={benar || (eng ? susun.includes(x) : salah.includes(x))} onClick={() => pilih(x)}>{label(x)}</button>)}
      </div>
      {benar ? <p role="status" className="tantangan-kata baik">{tr("Benar!", "Correct!", "答對了！")}</p>
        : petunjuk && <p role="status" className="tantangan-kata">{salah.length > 0 && tr("Belum tepat. ", "Not quite. ", "還差一點。")}{isiPetunjuk}</p>}
    </div>
    <div className="bee-foot">
      {benar ? <button ref={lanjutRef} type="button" className="bee-main" onClick={lanjut}>{i === soal.length - 1 ? tr("Lihat hasil", "See results", "查看結果") : tr("Lanjut", "Next", "下一題")}<Ikon nama="maju" tebal={3} /></button>
        : <button type="button" className="bee-soft" disabled={petunjuk} onClick={() => setPetunjuk(true)}>{tr("Petunjuk", "Hint", "提示")}</button>}
    </div>
  </>;
}
