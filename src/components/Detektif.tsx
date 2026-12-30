import { useRef, useState } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { alasanCatatan, alasanMeleset, langkahKasus, rencanaKasus, tulisLangkah, type Kasus } from "../lib/detektif";
import { bintangDari, catatLain, catatanGame, type HasilPermainan } from "../lib/permainan";
import { answerSound } from "./AnswerSound";
import Ikon from "./Ikon";
import MathText from "./MathText";
import QuestionVisual from "./QuestionVisual";
import type { Huruf, Soal } from "../types";
import { HasilGame, Percikan, useGame, useSesiGame } from "./Permainan";

/** How many case ids a topic remembers, so finished cases do not return at once. */
const INGAT = 24;

function TransferQuestion({question:q}: {question:Soal}) {
  const {bahasa} = useBahasa();
  const tr = translate(bahasa);
  const [open,setOpen] = useState(false);
  const [attempts,setAttempts] = useState<Huruf[]>([]);
  const correct = attempts.includes(q.kunci);
  const text = q.teks[bahasa];
  return <div className="kasus-transfer">
    <button type="button" aria-expanded={open} onClick={()=>setOpen(!open)}>{tr("Coba soal serupa", "Try a similar question", "試試類似的題目")}</button>
    {open && <div><p><MathText text={text.pertanyaan}/></p>
      <QuestionVisual soal={q} revealed={correct}/>
      <div className="case-lines repairs">{(["A","B","C","D"] as const).map(h=>
        <button type="button" key={h} disabled={correct || attempts.includes(h)} onClick={()=>setAttempts([...attempts,h])}>
          <MathText text={text.pilihan[h]}/></button>)}</div>
      {attempts.length>0 && <p role="status">{correct ? tr("Tepat!", "Correct!", "答對了！") :
        tr("Cek gambar dan coba lagi.", "Check the picture and try again.", "看看圖再試一次。")}</p>}
    </div>}
  </div>;
}

/** Bibi made one mistake. Find it, then mend it. Every round has new cases from the current topic. */
export default function Detektif() {
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const { progress, update, grade, unit } = useGame();
  const { mulai, selesai, badge } = useSesiGame("find");
  const catatan = catatanGame(progress, "find", unit!.id);
  const ingat = useRef(catatan.terakhir ?? []);
  const baru = () => rencanaKasus(unit!.soal, grade, (id) => ingat.current.includes(id));
  const [kasus, setKasus] = useState<Kasus[]>(baru);
  const [n, setN] = useState(0);
  const [ketemu, setKetemu] = useState(false);
  const [beres, setBeres] = useState(false);
  /** steps already checked and found to be right */
  const [aman, setAman] = useState<number[]>([]);
  const [gagal, setGagal] = useState<(number | string)[]>([]);
  const [bersih, setBersih] = useState(0);
  const [hintLevel,setHintLevel] = useState(0);
  const [hasil, setHasil] = useState<HasilPermainan>();
  const area = useRef<HTMLDivElement>(null);
  const k = kasus[n];

  function reset(i: number) {
    setN(i); setKetemu(false); setBeres(false); setAman([]); setGagal([]); setHintLevel(0);
    if (area.current) area.current.scrollTop = 0;
  }
  function ulangi() {
    mulai(); setKasus(baru()); setBersih(0); setHasil(undefined); reset(0);
  }
  function periksa(i: number) {
    if (ketemu || aman.includes(i)) return;
    answerSound(i === k.salah);
    if (i === k.salah) setKetemu(true);
    else setAman([...aman, i]);
  }
  function perbaiki(nilai: number | string, benar: boolean) {
    answerSound(benar);
    if (!benar) return setGagal([...gagal, nilai]);
    const tanpaSalah = !aman.length && !gagal.length && hintLevel < 2;
    setBeres(true);
    setBersih(bersih + Number(tanpaSalah));
    update((p) => catatLain(p, grade, "mtk", (k.jenis === "langkah" ? k.soal : k.soal[k.salah]).tingkat, tanpaSalah));
  }
  function lanjut() {
    if (n < kasus.length - 1) return reset(n + 1);
    const ids = kasus.flatMap((x) => (x.jenis === "langkah" ? [x.soal.id] : x.soal.map((q) => q.id)));
    ingat.current = [...ids, ...ingat.current].slice(0, INGAT);
    setHasil(selesai({
      kunci: unit!.id, benar: bersih, dijawab: kasus.length, bintang: bintangDari(bersih, kasus.length),
      terakhir: ingat.current, tugas: "jelajah:detektif",
    }));
  }

  if (hasil) return <HasilGame hasil={hasil} badge={badge}
    judul={tr("Semua kasus terpecahkan!", "Every case solved!", "案件全部解開了！")}
    isi={bersih === kasus.length ? tr("Tidak ada satu pun salah ketuk. Mata detektifmu tajam!", "Not a single wrong tap. You have sharp detective eyes!", "一次都沒點錯，你的偵探眼睛真厲害！")
      : tr(`${bersih} dari ${kasus.length} kasus langsung ketemu. Makasih sudah membantu Bibi!`, `You solved ${bersih} of ${kasus.length} on the first try. Thanks for helping Bibi!`, `${kasus.length} 個案件中，有 ${bersih} 個一次就找對。謝謝你幫忙 Bibi！`)}
    terbaik={tr(`${hasil.terbaik} dari 3 langsung ketemu`, `${hasil.terbaik} of 3 on the first try`, `3 個中有 ${hasil.terbaik} 個一次找對`)}
    utama={{ label: tr("Kasus baru", "New cases", "新的案件"), onClick: ulangi }} />;

  const langkah = k.jenis === "langkah";
  const baris: { isi: string; tanya?: string }[] = langkah
    ? langkahKasus(k.soal, bahasa).map((_, i) => ({ isi: tulisLangkah(k, i, bahasa, beres ? k.benar : k.tulis) }))
    : k.soal.map((q, i) => ({ tanya: q.teks[bahasa].pertanyaan, isi: q.teks[bahasa].pilihan[i === k.salah && !beres ? k.tulis : q.kunci] }));
  const pilihan = langkah
    ? k.pilihan.map((x) => ({ nilai: x as number | string, benar: x === k.benar, isi: `$${k.kiri} = ${x}$` }))
    : k.pilihan.map((h) => ({ nilai: h as number | string, benar: h === k.soal[k.salah].kunci, isi: k.soal[k.salah].teks[bahasa].pilihan[h] }));
  const terakhir = gagal[gagal.length - 1];
  const alasan = terakhir === undefined ? "" : k.jenis === "langkah" ? alasanMeleset(k, terakhir as number, bahasa) : alasanCatatan(k, terakhir as "A", bahasa);
  const penjelasan = langkah ? [`$${k.kiri} = ${k.benar}$`] : langkahKasus(k.soal[k.salah], bahasa);
  const question = k.jenis === "langkah" ? k.soal : k.soal[k.salah];
  const usedPrompts = new Set(kasus.flatMap(c=>(c.jenis==="langkah"?[c.soal]:c.soal).map(q=>q.teks.en.pertanyaan)));
  const similar = unit!.soal.filter(q=>q.topik.en===question.topik.en && !usedPrompts.has(q.teks.en.pertanyaan));
  const extra = similar.length ? similar[n % similar.length] : undefined;
  return <>
    <div className="bee-scroll discover detektif" ref={area} key={n}>
      <div className="bee-row"><strong>{tr("Kasus", "Case", "案件")} {n + 1}/{kasus.length}</strong><span className="kasus-topik">{unit!.topik[0][bahasa]}</span></div>
      {langkah ? <p className="case-question"><MathText text={k.soal.teks[bahasa].pertanyaan} /></p>
        : <p className="case-question">{tr("Ini buku catatan Bibi. Satu jawabannya keliru!", "This is Bibi’s notebook. One answer is wrong!", "這是 Bibi 的筆記本，有一個答案寫錯了！")}</p>}
      <p>{beres ? tr("Kasus beres!", "Case solved!", "破案了！") : ketemu ? tr("Ketemu! Sekarang pilih jawaban yang benar.", "Found it! Now choose the right answer.", "找到了！現在選出正確的答案。")
        : langkah ? tr("Ada satu hitungan yang salah. Langkah mana, ya?", "One sum is wrong. Which step is it?", "有一步算錯了。是哪一步呢？") : tr("Ketuk jawaban yang salah.", "Tap the wrong answer.", "點出錯誤的答案。")}</p>
      <div className="case-lines">
        {baris.map((b, i) => {
          const ini = ketemu && i === k.salah;
          return <button key={i} type="button" disabled={ketemu} aria-disabled={aman.includes(i) || undefined}
            className={ini ? (beres ? "correct" : "fix") : aman.includes(i) ? "aman" : ""} onClick={() => periksa(i)}>
            <b>{aman.includes(i) ? "✓" : i + 1}</b>
            <span>{b.tanya && <small><MathText text={b.tanya} /></small>}<MathText text={b.isi} /></span>
            {aman.includes(i) && <span className="sr-only">{tr("sudah benar", "already right", "沒有錯")}</span>}
          </button>;
        })}
        {beres && <Percikan />}
      </div>
      {!ketemu && aman.length > 0 && <p role="status" className="kasus-kata">{tr("Yang itu sudah benar. Cek yang lain, ya.", "That one is right. Check the others.", "那個沒有錯，看看其他的吧。")}</p>}
      {ketemu && !beres && <>
        <div className="case-lines repairs">{pilihan.map((x) =>
          <button key={x.nilai} type="button" disabled={gagal.includes(x.nilai)} className={gagal.includes(x.nilai) ? "oops" : ""} onClick={() => perbaiki(x.nilai, x.benar)}><MathText text={x.isi} /></button>)}</div>
        {(alasan || hintLevel>0) && <div className="kasus-kata" role="status">
          {tr("Coba kerjakan lagi dengan gambar. Periksa angka yang diketahui sebelum memilih.", "Try the picture. Check the given quantities before choosing again.", "試著看圖，先檢查題目給的數量，再選一次。")}
        </div>}
        {(alasan || hintLevel>0) && <QuestionVisual soal={question} revealed={false}/>}
        {hintLevel<2 && <button type="button" className="kasus-hint" onClick={()=>setHintLevel(alasan ? 2 : hintLevel+1)}>
          {hintLevel || alasan ? tr("Lihat satu langkah", "Show one step", "看一個步驟") : tr("Petunjuk bergambar", "Picture hint", "看圖提示")}</button>}
        {hintLevel===2 && <p className="kasus-kata" role="status"><MathText text={alasan || penjelasan[0]}/></p>}
      </>}
      {beres && <div className="bee-reveal" role="status">
        <strong>{tr("Begini yang benar", "Here is how it works", "正確的算法")}</strong>
        <ol className="bee-steps">{penjelasan.map((l, i) => <li key={i}><MathText text={l} /></li>)}</ol>
        {extra && <TransferQuestion key={k.id} question={extra}/>}
      </div>}
    </div>
    {beres && <div className="bee-foot"><button type="button" className="bee-main" onClick={lanjut}>
      {n === kasus.length - 1 ? tr("Lihat hasil", "See results", "查看結果") : tr("Kasus berikutnya", "Next case", "下一個案件")}<Ikon nama="maju" tebal={3} />
    </button></div>}
  </>;
}
