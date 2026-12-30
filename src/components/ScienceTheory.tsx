import Circuit, { circuitModel } from "./Circuit";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useBahasa } from "../i18n";
import { scienceTopics } from "../data/bank/science";
import { scienceIdeas } from "../data/bank/science/ideas";
import { translate } from "../lib/bibi";
import type { Unit } from "../lib/jalur";
import { acak } from "../lib/util";
import type { Sains } from "../types";
import { answerSound } from "./AnswerSound";
import Ikon from "./Ikon";
import Lebah from "./Lebah";

/** Explore five picture cards, then match one of them to its clue. */
export default function ScienceTheory({ unit, subject, star, replay, quick, earn, onMap, advance }: {
  unit: Unit; subject: Sains; star: ReactNode; quick: boolean; replay: boolean;
  earn: () => void; onMap: () => void; advance?: () => void;
}) {
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const topic = unit.topik[0].en;
  const { concepts } = scienceTopics(subject, unit.soal[0].kelas).find(x => x.name.en === topic)!;
  const [sample, setSample] = useState(0);
  const [choices, setChoices] = useState<number[]>();
  const [wrong, setWrong] = useState<number[]>([]);
  const [hint, setHint] = useState(false);
  const [won, setWon] = useState(false);
  const [again] = useState(replay);
  const stage = useRef<HTMLDivElement>(null);
  const card = concepts[sample];
  const exercise = !!choices && !won;
  const show = () => requestAnimationFrame(() => {
    const box = stage.current?.getBoundingClientRect();
    if (box && (box.top < 0 || box.bottom > window.innerHeight - 85)) stage.current?.scrollIntoView({ block: "start" });
  });
  function explore(i: number) {
    setSample(i); setChoices(undefined); setWrong([]); setHint(false); setWon(false);
  }
  function start() {
    const i = acak([0, 1, 2, 3, 4].filter(n => n !== sample))[0];
    explore(i);
    setChoices(acak([i, ...acak([0, 1, 2, 3, 4].filter(n => n !== i)).slice(0, 2)]));
    show();
  }
  const initialized = useRef(false);
  useEffect(() => {
    if (quick && !initialized.current) {
      initialized.current = true;
      start();
    }
  }, [quick]);
  function pick(i: number) {
    answerSound(i === sample);
    if (i !== sample) return setWrong([...wrong, i]);
    setWon(true); setHint(false); earn(); show();
  }
  const turn = tr("Giliranmu", "Your turn", "換你試試");
  const map = tr("Lihat peta", "View map", "查看地圖");
  return <div ref={stage} className="lab-activity" data-won={won}>
    <div className="lab-explain"><Lebah ukuran={80}/><p>{scienceIdeas[topic][bahasa]}</p></div>
    {(topic === "Electric circuits" || topic === "Currents and electromagnets") && <Circuit key={sample} model={circuitModel(topic !== "Electric circuits",sample)} />}
    <div className="lab-scene">
      <div className="lab-board">
        <div className="lab-sentence lab-concept" aria-live="polite">
          <div className="lab-picture" key={sample + "-" + exercise} aria-hidden="true">{exercise && !hint ? "❓" : card.emoji}</div>
          {!exercise && <b>{card.term[bahasa]}</b>}
          <span>{card.clue[bahasa]}</span>
        </div>
      </div>
    </div>
    <div className="lab-play">
      {won ? <div className="lab-victory" role="status">{star}<div>
        <b>{again ? tr("Hebat, kamu berhasil lagi!", "You did it again!", "又成功了！") : tr("Kamu dapat bintang!", "You earned a star!", "你獲得一顆星！")}</b>
        <p>{tr("Coba kartu lain atau kembali ke peta.", "Try another card or visit the map.", "可以換張卡片，或回到地圖。")}</p></div>
      </div> : <>
        <p className="lab-instruction">{exercise ? <><b>{turn} · </b>{tr("Apa namanya?", "What is it called?", "它叫什麼？")}</>
          : tr("Ketuk gambar untuk menjelajah.", "Tap a picture to explore.", "點圖片，看看是什麼。")}</p>
        {choices ? <div className="lab-choices">{choices.map(i =>
          <button key={i} type="button" className="lab-option" data-wrong={wrong.includes(i)} disabled={wrong.includes(i)} onClick={() => pick(i)}>{concepts[i].term[bahasa]}</button>)}</div>
          : <div className="lab-examples">{concepts.map((c, i) =>
            <button key={c.emoji + i} type="button" aria-pressed={i === sample} aria-label={c.term[bahasa]} onClick={() => explore(i)}>{c.emoji}</button>)}</div>}
        {wrong.length > 0 && <p className="lab-try" role="status">{tr("Coba lagi. Buka petunjuk jika perlu.", "Try again. Use the hint if you need it.", "再試一次，需要時可以看提示。")}</p>}
      </>}
      <div className="lab-footer">
        {exercise ? <><button type="button" className="lab-soft" onClick={() => explore(sample)}>{tr("Kembali", "Go back", "返回")}</button>
          <button type="button" className="lab-main" aria-pressed={hint} onClick={() => setHint(!hint)}>{hint ? tr("Tutup petunjuk", "Hide hint", "收起提示") : tr("Petunjuk", "Hint", "提示")}</button></>
          : won ? <><button type="button" className="lab-soft" onClick={() => explore((sample + 1) % 5)}>{tr("Coba lagi", "Play again", "再玩一次")}</button>
            <button type="button" className="lab-main" onClick={advance ?? onMap}>{advance ? tr("Latihan","Practice","練習") : map}<Ikon nama="maju"/></button></>
          : <><button type="button" className="lab-soft" onClick={onMap}><Ikon nama="rumah"/>{map}</button>
            <button type="button" className="lab-main" onClick={start}>{turn}<Ikon nama="maju" tebal={3}/></button></>}
      </div>
    </div>
  </div>;
}
