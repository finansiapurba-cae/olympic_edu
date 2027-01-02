// One maths question as a video stage. render.mjs sets the state and takes the pictures.
import { useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import "katex/dist/katex.min.css";
import "@fontsource-variable/nunito";
import "@fontsource-variable/fredoka";
import "../../src/index.css";
import "./film.css";
import { PenyediaBahasa } from "../../src/i18n";
import { Diagram } from "../../src/components/Visualisasi";
import MathText from "../../src/components/MathText";
import Logo from "../../src/components/Logo";
import meadow from "../../src/assets/meadow.webp";
import packs from "../../src/data/bank/paket.json";
import type { Huruf, Paket, Soal } from "../../src/types";

type Lang = "id" | "en" | "zh";
type Show = { id: string; phase: "ask" | "think" | "step" | "answer" | "end"; step: number; count: number; say: Lang | ""; langs: Lang[] };
const letters: Huruf[] = ["A", "B", "C", "D"];
const all = Object.values(packs as unknown as Record<string, Paket>).flatMap(p => p.soal.map((q, i) => ({ q: q as Soal, p, i })));

/** Shrinks its content until it fits. */
function Fit({ children, k, max = 1.6 }: { children: React.ReactNode; k: string; max?: number }) {
  const box = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const b = body.current!, o = box.current!;
    let z = max;
    for (; z > .4; z -= .04) {
      b.style.setProperty("zoom", String(z));
      const r = b.getBoundingClientRect();
      const wide = [...b.querySelectorAll("*")].some(e => e.getBoundingClientRect().right > o.getBoundingClientRect().right + 1);
      if (r.height <= o.clientHeight && b.scrollWidth <= b.clientWidth + 1 && !wide) break;
    }
  }, [k]);
  return <div className="qf-fit" ref={box}><div ref={body}>{children}</div></div>;
}

function Film() {
  const [s, set] = useState<Show>({ id: all[0].q.id, phase: "ask", step: 0, count: 0, say: "", langs: ["id", "en"] });
  (window as unknown as { film: (n: Partial<Show>) => void }).film = n => flushSync(() => set(o => ({ ...o, ...n })));
  const { q, p, i } = all.find(x => x.q.id === s.id)!;
  const [one, two] = s.langs;
  const last = q.teks.id.pembahasan.length - 2;
  // Pictures that show the reasoning open with the first step. The others wait, so the answer stays a surprise.
  const open = s.phase === "answer" || s.phase === "end" || s.phase === "step" && (s.step >= last || ["grid", "kelompok", "pasangan", "pp"].includes(q.visual?.j ?? ""));
  const text = (l: Lang) => q.teks[l];
  const visual = q.teks[one].visual ?? q.visual;
  const line = (l: Lang) => s.phase === "ask" ? "" : s.phase === "think" ? { id: "Coba jawab dulu, ya!", en: "Try it first!", zh: "先試試看吧！" }[l]
    : s.phase === "end" ? { id: "Hebat! Ayo coba soal berikutnya.", en: "Great work! Let’s try the next one.", zh: "太棒了！我們來試試下一題吧。" }[l] : text(l).pembahasan[s.step];
  const note = (l: Lang) => s.phase === "ask" ? { id: "Dengarkan soalnya, lalu pilih jawabanmu.", en: "Listen to the question, then pick your answer.", zh: "先聽題目，再選答案。" }[l] : line(l);
  const same = two && letters.every(x => q.teks[one].pilihan[x] === q.teks[two].pilihan[x]);
  return <div className={"qf" + (two ? "" : " solo")} lang={one === "zh" ? "zh-TW" : one} style={{ backgroundImage: `linear-gradient(#ffffff66,#ffffff1a),url(${meadow})` }}>
    <header><Logo /><span className="qf-pack">{p.judul[one]}{two && <small>{p.judul[two]}</small>}</span>
      <span className="qf-grade">{{ id: "Kelas", en: "Grade", zh: "年級" }[one]}{two && " · Grade"} {q.kelas}</span><span className="qf-no">{i + 1}/{p.soal.length}</span></header>
    <section className="qf-left">
      <div className="qf-ask"><Fit k={s.id} max={1}><p className={s.phase === "ask" && s.say === one ? "on" : ""}><MathText text={text(one).pertanyaan} /></p>
        {two && <p className={"two" + (s.phase === "ask" && s.say === two ? " on" : "")}><MathText text={text(two).pertanyaan} /></p>}</Fit></div>
      <div className={"qf-pic" + (s.phase === "step" && s.step < last ? " early" : "")}>{visual && <Fit k={s.id + open}><Diagram spes={visual} tampil={open} /></Fit>}</div>
    </section>
    <section className="qf-right">{letters.map(x => <div key={x} className={"qf-opt" + (s.phase === "answer" || s.phase === "end" ? x === q.kunci ? " yes" : " no" : "")}>
      <b>{x}</b><span><MathText text={q.teks[one].pilihan[x]} />{two && !same && <small><MathText text={q.teks[two].pilihan[x]} /></small>}</span>
      {(s.phase === "answer" || s.phase === "end") && x === q.kunci && <i>✓</i>}</div>)}</section>
    {s.phase === "think" && s.count > 0 && <div className="qf-count" key={s.count}>{s.count}</div>}
    <footer><em>BIBI</em><div><Fit k={s.id + s.phase + s.step} max={1}><p className={s.phase !== "ask" && s.say === one ? "on" : ""}><MathText text={note(one)} /></p>
      {two && <p className={"two" + (s.phase !== "ask" && s.say === two ? " on" : "")}><MathText text={note(two)} /></p>}</Fit></div></footer>
  </div>;
}
createRoot(document.getElementById("root")!).render(<PenyediaBahasa><Film /></PenyediaBahasa>);
