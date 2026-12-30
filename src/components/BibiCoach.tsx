import { useState } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { coachTip } from "../lib/bibiCoach";
import { recall } from "../lib/bibiPractice";
import type { Soal } from "../types";
import { ReadingText, useReadingPreference } from "./ReadingPreference";
import Lebah from "./Lebah";
import "./BibiCoach.css";

/** Preserve the chosen reading system in worked examples and bonus feedback. */
export function BibiReading({ text }: { text: string }) {
  return <>{text.split(/(\p{Script=Han}+ · )([\p{Script=Latin} ]+)/gu).map((part,index) =>
    index % 3 === 2 ? <ReadingText key={index} value={part} /> : part)}</>;
}

export function BibiHint({ q }: { q: Soal }) {
  const { bahasa } = useBahasa();
  const { notation } = useReadingPreference();
  return <aside className="bibi-clue"><Lebah ukuran={36} /><p>{coachTip(q, bahasa, notation)}</p></aside>;
}

/** A short, ungraded bridge from counting objects to moving along a number line.
 * Save the step in the current draft. Children may skip it or answer the main item directly. */
export function NumberBridge({ step, advance }: { step: number; advance: (next: number) => void }) {
  const tr = translate(useBahasa().bahasa);
  const [picked, setPicked] = useState<number>();
  const tasks = [
    { start: 1, from: 4, target: 5, choices: [3,5,6],
      prompt: tr("Sesudah 4, angka berapa?", "Which number comes just after 4?", "4 的下一個數是多少？"),
      hint: tr("Dari 4, geser satu ke kanan.", "Go one place right from 4.", "從 4 向右移一格。") },
    { start: 7, from: 11, target: 10, choices: [10,12,9],
      prompt: tr("Tepat sebelum 11, angka berapa?", "Which number comes just before 11?", "11 的前一個數是多少？"),
      hint: tr("Dari 11, geser satu ke kiri.", "Go one place left from 11.", "從 11 向左移一格。") },
    { start: 14, from: 19, target: 18, choices: [17,20,18],
      prompt: tr("Sekarang, tepat sebelum 19?", "Now find the number just before 19.", "現在找出 19 的前一個數。"),
      hint: tr("Coba mundur satu dari 19.", "Count one step back from 19.", "從 19 往回數一格。") },
  ];
  const task = tasks[step];
  if (!task) return null;
  const solved = picked === task.target;
  const next = (n: number) => { setPicked(undefined); advance(n); };
  return <section className="bibi-extra number-bridge" aria-label={tr("Pemanasan 1–20", "Warm-up 1–20", "1–20 暖身")}>
    <div className="bibi-pair">
      <strong>{tr("Pemanasan 1–20", "Warm-up 1–20", "1–20 暖身")} · {step+1}/{tasks.length}</strong>
      <button type="button" className="bibi-skip" onClick={() => next(tasks.length)}>{tr("Lewati", "Jump ahead", "跳過")}</button>
    </div>
    <p aria-live="polite">{task.prompt}</p>
    <ol className="bibi-track">{Array.from({length:7}, (_,i) => i+task.start).map(n =>
      <li key={n} className={n === task.from ? "start" : n === task.target ? "goal" : undefined}>{n === task.target && !solved ? "?" : n}</li>)}</ol>
    <div className="bibi-pair">{task.choices.map(n =>
      <button type="button" key={n} className="bibi-pick" aria-pressed={picked===n} disabled={solved}
        onClick={() => setPicked(n)}>{n}</button>)}</div>
    <div role="status">{solved
      ? <button className="bibi-next" type="button" onClick={() => next(step+1)}>
          {task.from} {task.target > task.from ? "+" : "−"} 1 = {task.target} · {step+1 === tasks.length ? tr("Kembali ke soal", "Back to the question", "回到題目") : tr("Berikutnya", "Next step", "下一步")} →
        </button>
      : picked !== undefined && <p className="bibi-again">{task.hint}</p>}
    </div>
  </section>;
}

/** Retrieval after success is a separate, optional activity. The normal Continue button
 * stays available, and answers here never change hearts, streaks or parent statistics. */
export function BibiBonus({ q, past }: { q: Soal; past: Soal[] }) {
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const [picked, setPicked] = useState<number>();
  const [right] = useState(() => Math.random() < .5 ? 0 : 1);
  const task = recall(q, past, bahasa);
  if (!task) return null;
  return <section className="bibi-extra bibi-bonus">
    <strong>{tr("Tantangan bonus · Tanpa nilai", "Bonus challenge · Just for practice", "額外挑戰 · 自由練習，不計分")}</strong>
    <p>{task.prompt}</p>
    <div className="bibi-pair">{[0,1].map(i =>
      <button key={i} className="bibi-pick" type="button" disabled={picked !== undefined}
        aria-pressed={i===picked} onClick={() => setPicked(i)}>
        {picked !== undefined && i === right && "✓ "}{q.kata
          ? <ReadingText value={i === right ? task.correct : task.other} /> : i === right ? task.correct : task.other}
      </button>)}</div>
    {picked !== undefined && <p role="status">
      <strong>{picked === right ? tr("Tepat!", "Exactly!", "答對了！") : tr("Coba perhatikan.", "Look at the reasoning.", "一起看看原因。")}</strong> {q.kata ? <BibiReading text={task.reason} /> : task.reason}
    </p>}
  </section>;
}
