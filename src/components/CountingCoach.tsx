import { useEffect, useRef } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { freshPicture } from "../lib/countingCoach";
import type { CountCoachState, Soal } from "../types";
import { Picture } from "./Picture";
import { answerSound } from "./AnswerSound";
import "./CountingCoach.css";

export default function CountingCoach({q, original, state, change, finish}: {
  q: Soal; original: {count: number; icon: string}; state: CountCoachState;
  change: (state: CountCoachState) => void; finish: () => void;
}) {
  const {bahasa, t} = useBahasa();
  const tr = translate(bahasa);
  const {phase, marks, guess} = state;
  const fresh = freshPicture(q, original);
  const independent = phase === "fresh" || phase === "solved";
  const picture = independent ? fresh : original;
  const choices = independent ? fresh.options : Object.values(q.teks[bahasa].pilihan).map(Number);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, [phase]);
  function select(value: number) {
    const ok = value === picture.count;
    answerSound(ok);
    if (ok) change({ id: state.id, phase: independent ? "solved" : "fresh", marks: [] });
    else change({...state, guess: value});
  }
  const hint = guess === undefined || guess === picture.count
    ? tr("Sentuh setiap benda satu kali, dari kiri ke kanan.", "Touch each object once, from left to right.", "從左到右，每個物品點一次。")
    : guess < picture.count
      ? tr("Sepertinya ada yang terlewat. Sentuh yang belum bertanda, baris demi baris.", "You may have missed one. Look for unmarked objects, one row at a time.", "可能漏數了。逐行找找還沒標記的物品。")
      : tr("Mungkin ada yang terhitung dua kali. Sentuh tiap benda sekali saja.", "You may have counted one twice. Touch each object just once.", "可能重複數了。每個物品只點一次。");
  return <main className="count-coach" data-count-phase={phase}>
    <h1 ref={heading} tabIndex={-1}>{phase === "hint" ? tr("Hitung bersama Bibi", "Count with Bibi", "和 Bibi 一起數")
      : phase === "model" ? tr("Begini cara Bibi menghitung", "Watch how Bibi counts", "看看 Bibi 怎麼數")
      : phase === "fresh" ? tr("Sekarang coba sendiri", "Now try one on your own", "換你自己試試")
      : tr("Kamu berhasil menghitungnya!", "You counted it yourself!", "你自己數對了！")}</h1>
    <p role="status">{phase === "hint" ? hint : phase === "model"
      ? tr("Baca nomor dari kiri ke kanan. Nomor terakhir menunjukkan jumlah semuanya.", "Read the numbers from left to right. The last number tells you how many there are.", "從左到右讀出數字。最後一個數字就是物品的總數。")
      : phase === "fresh" ? guess === undefined
        ? tr("Hitung benda pada gambar baru ini. Ada berapa?", "Count the objects in this new picture. How many are there?", "數數這張新圖裡的物品。一共有幾個？")
        : tr("Coba lagi. Hitung satu baris dulu, lalu lanjut ke baris berikutnya.", "Try again. Count one row, then keep counting on the next row.", "再試一次。先數完一行，再接著數下一行。")
      : tr("Jumlahnya", "You found", "你數出了") + " " + fresh.count + "!"}</p>
    <div className="count-grid">
      {Array.from({length: picture.count}, (_, i) => {
        const mark = marks.indexOf(i);
        const number = phase === "model" ? i + 1 : mark + 1;
        return phase === "hint" ? <button key={i} type="button" aria-pressed={mark >= 0}
          aria-label={tr("Benda", "Object", "物品") + " " + (i + 1)}
          onClick={() => { if (mark < 0) change({...state, marks: [...marks, i]}); }}>
          <span aria-hidden="true"><Picture text={picture.icon}/></span>{number > 0 && <b>{number}</b>}
        </button> : <span className="count-object" key={i}><Picture text={picture.icon}/>{phase === "model" && <b>{number}</b>}</span>;
      })}
    </div>
    {phase === "model" && <p><strong>{picture.count}</strong> {picture.icon}</p>}
    {phase === "hint" || phase === "fresh" ? <>
      <fieldset><legend>{tr("Pilih jumlahnya", "Choose how many", "選擇數量")}</legend>
        <div className="count-options">{choices.map(n => <button type="button" key={n} onClick={() => select(n)}>{n}</button>)}</div>
      </fieldset>
      {phase === "hint" && <button className="count-action" type="button" onClick={() => change({...state, phase: "model"})}>
        {tr("Tunjukkan caranya", "Show me how", "示範給我看")}</button>}
    </> : <button className="count-action" type="button" onClick={phase === "solved" ? finish : () => change({id: state.id, phase: "fresh", marks: []})}>
      {phase === "solved" ? t.pljLanjut : tr("Coba gambar baru", "Try a new picture", "試試新圖片")}</button>}
  </main>;
}
