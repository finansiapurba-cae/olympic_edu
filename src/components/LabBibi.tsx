import { useState } from "react";
import { experimentFor, type Specimen } from "../data/experiments";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { catatMisi } from "../lib/misi";
import { acak } from "../lib/util";
import type { Sains } from "../types";
import type { ActivityProps } from "./Activities";
import { answerSound } from "./AnswerSound";
import "./LabBibi.css";

/** Six things, three of each kind, in a random order. */
const pilih = (items: Specimen[]) => acak([0, 1].flatMap(r => acak(items.filter(x => x.result === r)).slice(0, 3)));

/** Guess first, then watch the experiment. Wrong guesses cost nothing. */
export default function LabBibi({ grade, subject, update }: ActivityProps & { subject: Sains }) {
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const lab = experimentFor(subject, grade);
  const [items, setItems] = useState(() => pilih(lab.items));
  const [guesses, setGuesses] = useState<number[]>([]);
  const [i, setIndex] = useState(0);
  const item = items[i];
  const guess = guesses[i];
  const tested = guess !== undefined;
  const right = guesses.filter((g, n) => g === items[n].result).length;

  function test(side: number) {
    if (tested) return;
    answerSound(side === item.result);
    setGuesses([...guesses, side]);
    if (i === items.length - 1) update(p => catatMisi(p, "jelajah"));
  }
  if (!item) return <div className="bee-scroll uji uji-akhir">
    <h3>{tr("Percobaan selesai!", "Experiment complete!", "實驗完成！")}</h3>
    <p role="status">{tr(`${right} dari 6 tebakanmu tepat.`, `${right} of your 6 guesses were right.`, `六個猜測中，你猜對了 ${right} 個。`)}</p>
    <div className="uji-hasil">{lab.results.map((r, n) => <section key={r.label.en}>
      <strong><span aria-hidden="true">{r.emoji}</span> {r.label[bahasa]}</strong>
      <ul>{items.filter(x => x.result === n).map(x => <li key={x.name.en}><span aria-hidden="true">{x.emoji}</span>{x.name[bahasa]}</li>)}</ul>
    </section>)}</div>
    {lab.safety && <p className="uji-aman">⚠️ {lab.safety[bahasa]}</p>}
    <button className="bee-main" onClick={() => { setItems(pilih(lab.items)); setGuesses([]); setIndex(0); }}>{tr("Percobaan baru", "New experiment", "再做一次實驗")}</button>
  </div>;
  const result = lab.results[item.result];
  return <>
    <div className="bee-scroll uji">
      <div className="growth-dots" aria-hidden="true">{items.map((x, n) => <i key={x.name.en} className={guesses[n] !== undefined ? "filled" : ""}/>)}</div>
      <h3>{lab.question[bahasa]}</h3>
      <div className="uji-panggung" data-scene={lab.scene} data-result={tested ? item.result : undefined}>
        {lab.scene === "magnet" && <span className="uji-magnet" aria-hidden="true">🧲</span>}
        {lab.scene === "bulb" && <><svg className="uji-kabel" viewBox="0 0 200 120" aria-hidden="true"><path d="M83 96H24V26H86M114 26H176V96H117"/></svg>
          <span className="uji-lampu" aria-hidden="true">💡</span><span className="uji-baterai" aria-hidden="true">🔋</span></>}
        {(lab.scene === "tank" || lab.scene === "cup" || lab.scene === "acid") && <span className="uji-air" aria-hidden="true"/>}
        <span key={i} className="uji-benda" aria-hidden="true">{item.emoji}</span>
      </div>
      <p className="uji-nama">{item.name[bahasa]}</p>
      <div className="uji-pilihan" role="group" aria-label={lab.question[bahasa]}>
        {lab.results.map((r, n) => <button type="button" key={r.label.en} disabled={tested}
          className={!tested ? "" : n === item.result ? "tepat" : n === guess ? "meleset" : "redup"} onClick={() => test(n)}>
          <span aria-hidden="true">{r.emoji}</span>{r.label[bahasa]}
        </button>)}
      </div>
      {tested && <div className="bee-reveal" role="status">
        <strong>{guess === item.result ? tr("Tebakanmu tepat!", "Good guess!", "猜對了！") : tr("Ternyata: ", "Surprise: ", "結果是：") + result.label[bahasa]}</strong>
        <p>{item.note?.[bahasa] ?? result.why[bahasa]}</p>
      </div>}
    </div>
    {tested && <div className="bee-foot"><button className="bee-main" onClick={() => setIndex(i + 1)}>
      {i === items.length - 1 ? tr("Lihat hasil", "See results", "看結果") : tr("Uji berikutnya", "Test the next one", "試下一個")} →
    </button></div>}
  </>;
}
