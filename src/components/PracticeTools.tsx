import { useId, useRef, useState, type PointerEvent } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import Ikon from "./Ikon";
import "./PracticeTools.css";

type Stroke = { ink: string; d: string };
type DrawingEvent = PointerEvent<SVGSVGElement>;

// Store points in the SVG's coordinate system so a rotation or resize keeps every mark.
function point(e: DrawingEvent) {
  const box = e.currentTarget.getBoundingClientRect();
  return `${Math.round(720 * (e.clientX - box.left) / box.width)} ${Math.round(360 * (e.clientY - box.top) / box.height)}`;
}

/** The question key controls the lifetime of both the drawing and the typed notes. */
export default function PracticeTools() {
  const tr = translate(useBahasa().bahasa);
  const panelId = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const pointer = useRef<number | null>(null);
  const [open, setOpen] = useState(false);
  const [ink, setInk] = useState("#2357bb");
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [erased, setErased] = useState<Stroke[]>([]);
  const [notes, setNotes] = useState("");
  const pens = [
    ["#2357bb", tr("Biru", "Blue", "藍色")],
    ["#bd3158", tr("Merah", "Red", "紅色")],
    ["#04735e", tr("Hijau", "Green", "綠色")],
  ];

  function start(e: DrawingEvent) {
    if (pointer.current !== null || e.button !== 0 || !e.isPrimary) return;
    e.currentTarget.focus({ preventScroll: true });
    e.currentTarget.setPointerCapture(e.pointerId);
    pointer.current = e.pointerId;
    const p = point(e);
    // A single tap can make a counting dot, too.
    setStrokes(previous => [...previous, { ink, d: `M${p}L${p}` }]);
  }

  function move(e: DrawingEvent) {
    if (pointer.current !== e.pointerId) return;
    const p = point(e);
    setStrokes(previous => {
      const last = previous[previous.length - 1];
      if (!last || last.d.endsWith("L" + p)) return previous;
      return [...previous.slice(0, -1), { ink: last.ink, d: last.d + "L" + p }];
    });
  }

  function stop(e: DrawingEvent) {
    if (pointer.current === e.pointerId) pointer.current = null;
  }

  function undo() {
    pointer.current = null;
    if (strokes.length) setStrokes(strokes.slice(0, -1));
    else {
      setStrokes(erased);
      setErased([]);
    }
  }

  function togglePanel() {
    pointer.current = null;
    if (open) toggle.current?.focus({ preventScroll: true });
    setOpen(!open);
  }

  return <div className="practice-tools" onKeyDown={event => {
    // Keep the quiz's A–D, number and Enter shortcuts out of this workspace.
    event.stopPropagation();
    if (!open || event.nativeEvent.isComposing) return;
    if (event.key === "Escape") togglePanel();
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z" && !event.shiftKey
      && !(event.target instanceof HTMLTextAreaElement)) {
      event.preventDefault();
      undo();
    }
  }}>
    <button className="practice-tools-toggle" type="button" ref={toggle} aria-expanded={open}
      aria-controls={panelId} onClick={togglePanel}>
      <Ikon nama="pencil" />{tr("Papan coret", "Scratchpad", "草稿紙")}
      <Ikon nama={open ? "silang" : "turun"} className="h-4 w-4" />
    </button>
    <div className="practice-tools-panel" id={panelId} hidden={!open}>
      <div className="practice-tools-bar">
        <div className="practice-tools-pens" role="group" aria-label={tr("Warna pena", "Pen colour", "筆色")}>
          {pens.map(([color, name]) => <button type="button" key={color} title={name}
            aria-label={name} aria-pressed={ink === color} onClick={() => setInk(color)}>
            <span style={{ backgroundColor: color }}>{ink === color && <Ikon nama="centang" tebal={3} />}</span>
          </button>)}
        </div>
        <div className="practice-tools-actions">
          <button type="button" className="practice-tools-undo" disabled={!strokes.length && !erased.length}
            onClick={undo}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8 4 3 9l5 5M3 9h12a6 6 0 0 1 0 12h-3" />
            </svg>
            {tr("Urungkan", "Undo", "復原")}
          </button>
          <button type="button" className="practice-tools-clear" disabled={!strokes.length}
            onClick={() => { pointer.current = null; setErased(strokes); setStrokes([]); }}>
            {tr("Hapus gambar", "Clear drawing", "清除圖畫")}
          </button>
        </div>
      </div>
      <div className="practice-tools-paper">
        <svg className="practice-tools-board" viewBox="0 0 720 360" tabIndex={-1}
          role="img" aria-label={tr("Gambar dengan jari atau tetikus", "Draw with a finger or mouse", "用手指或滑鼠畫圖")}
          onPointerDown={start} onPointerMove={move} onPointerUp={e => { move(e); stop(e); }}
          onPointerCancel={stop} onLostPointerCapture={stop}>
          {strokes.map(({ ink, d }, index) => <path key={index} d={d} stroke={ink} fill="none"
            strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />)}
        </svg>
        {!strokes.length && <span aria-hidden="true">{tr("Gambar di sini", "Draw here", "在這裡畫圖")}</span>}
      </div>
      <textarea className="practice-tools-notes" rows={2} value={notes} onChange={e => setNotes(e.target.value)}
        aria-label={tr("Catatan hitung", "Working notes", "計算筆記")}
        placeholder={tr("Atau ketik hitunganmu di sini…", "Or type your working here…", "也可以在這裡輸入算式…")} />
      <p>{tr("Coretan dan catatan akan hilang saat kamu pindah soal.",
        "Your drawing and notes clear when you change questions.", "切換題目時，圖畫和筆記會自動清除。")}</p>
    </div>
  </div>;
}
