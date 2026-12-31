import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { sisaMadu } from "../lib/misi";
import { HIASAN, beli, jumlahHiasan, rumahDari, simpanHiasan, taruh } from "../lib/rumah";
import type { Progres } from "../types";
import GambarHiasan from "./GambarHiasan";
import Lebah, { IkonMadu } from "./Lebah";
import "./RumahBibi.css";

const GESER: Record<string, [number, number]> = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] };

/** Dunia kecil milik murid: hiasan dibeli dengan madu dari belajar, lalu digeser ke mana saja. */
export default function RumahBibi({ progress, update }: { progress: Progres; update: (fn: (p: Progres) => Progres) => void }) {
  const { bahasa, t } = useBahasa();
  const tr = translate(bahasa);
  const rumah = rumahDari(progress);
  const madu = sisaMadu(progress);
  const [pilih, setPilih] = useState<string | null>(null);
  const [geser, setGeser] = useState<{ id: string; x: number; y: number } | null>(null);
  const [kata, setKata] = useState("");
  const taman = useRef<HTMLDivElement>(null);
  const hiasan = HIASAN.find((h) => h.id === pilih);
  const punya = !!pilih && rumah.punya.includes(pilih);
  const tampil = !!pilih && !!rumah.taruh[pilih];
  const kurang = hiasan ? hiasan.harga - madu : 0;

  const letak = (e: PointerEvent) => {
    const r = taman.current!.getBoundingClientRect();
    const jepit = (n: number) => Math.min(94, Math.max(6, n));
    return { x: jepit(((e.clientX - r.left) / r.width) * 100), y: jepit(((e.clientY - r.top) / r.height) * 100) };
  };
  const lepas = () => {
    if (geser) update((p) => taruh(p, geser.id, geser.x, geser.y));
    setGeser(null);
  };
  const tombol = (e: KeyboardEvent, id: string) => {
    const g = GESER[e.key];
    if (!g) return;
    e.preventDefault();
    const [x, y] = rumah.taruh[id];
    update((p) => taruh(p, id, x + g[0], y + g[1]));
  };
  const ambil = () => {
    if (!hiasan) return;
    if (!punya) {
      update((p) => beli(p, hiasan.id));
      setKata(tr(`Wah, ${hiasan.nama.id.toLowerCase()}! Geser ke tempat yang kamu suka.`, `Wow, a ${hiasan.nama.en.toLowerCase()}! Drag it anywhere you like.`, `哇，${hiasan.nama.zh}！拖到你喜歡的地方吧。`));
      taman.current?.scrollIntoView({ block: "nearest" });
    } else if (tampil) update((p) => simpanHiasan(p, hiasan.id));
    else update((p) => taruh(p, hiasan.id, ...hiasan.letak));
  };

  return <>
    <div className="bee-scroll rumah-bibi">
      <div className="bee-row">
        <p>{tr("Yuk, hias rumahku pakai madu hasil belajarmu!", "Decorate my home with honey you earn by learning.", "用學習得到的蜂蜜佈置我的家。")}</p>
        <strong className="madu-saku"><IkonMadu className="h-6 w-6" />{madu}<span className="sr-only">{t.jalurMadu}</span></strong>
      </div>
      <div ref={taman} className={`taman ${rumah.malam ? "malam" : ""}`} role="group" aria-label={tr("Taman Bibi. Pilih hiasan, lalu geser atau pakai tombol panah.", "Bibi’s garden. Choose a decoration, then drag it or use the arrow keys.", "Bibi 的花園。選擇裝飾後可拖曳或用方向鍵移動。")}>
        <svg className="taman-latar" viewBox="0 0 320 280" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          {rumah.malam
            ? <><path d="M262 30a22 22 0 1 0 18 34 18 18 0 0 1-18-34" fill="#ffefb5" />{[[30, 30], [82, 62], [128, 24], [176, 54], [214, 22], [300, 92], [52, 100], [234, 88]].map(([x, y], i) => <circle key={i} className="bintang" cx={x} cy={y} r={i % 3 ? 1.8 : 2.6} fill="#fff7d1" />)}</>
            : <><circle cx="272" cy="44" r="21" fill="#ffd84f" /><path d="M36 54q2-14 17-12 7-13 22-6 15 0 15 13 0 8-10 8H46q-10 0-10-3m118-14q1-10 13-9 6-9 17-4 11 0 11 9 0 6-8 6h-25q-8 0-8-2" fill="#fff" opacity=".92" /></>}
          <path d="M0 190q70-46 150-14t170-20v124H0Z" fill={rumah.malam ? "#2f6b66" : "#a9e08b"} />
          <path d="M0 218q90-30 170-6t150-12v80H0Z" fill={rumah.malam ? "#24564f" : "#7fce6d"} />
          {/* rumah sarang */}
          <path d="M97 222q-6 22 20 32h30q-20-14-16-32Z" fill={rumah.malam ? "#5a6a55" : "#eed9a4"} />
          <path d="M78 222q-22 0-20-24 1-14 12-20 2-20 20-24 6-22 26-22t26 22q18 4 20 24 11 6 12 20 2 24-20 24Z" fill="#f6b73c" />
          <path d="M66 184h98M78 158h76" stroke="#dd9422" strokeWidth="5" strokeLinecap="round" />
          <path d="M100 222v-18q0-15 15-15t15 15v18Z" fill="#8a4f24" /><circle cx="125" cy="207" r="2.2" fill="#ffe08a" />
          <circle cx="86" cy="201" r="9" fill={rumah.malam ? "#fff2a8" : "#bfe7ff"} stroke="#fff" strokeWidth="3" /><circle cx="146" cy="201" r="9" fill={rumah.malam ? "#fff2a8" : "#bfe7ff"} stroke="#fff" strokeWidth="3" />
        </svg>
        <button type="button" className="langit" aria-pressed={!!rumah.malam} aria-label={tr("Malam hari", "Night time", "夜晚")}
          onClick={() => update((p) => ({ ...p, rumah: { ...rumahDari(p), malam: !rumahDari(p).malam } }))}>{rumah.malam ? "☀️" : "🌙"}</button>
        <div className="bibi-rumah">
          {kata && <p role="status">{kata}</p>}
          <Lebah ukuran={62} className="melayang" />
        </div>
        {HIASAN.filter((h) => rumah.taruh[h.id]).map((h) => {
          const [x, y] = geser?.id === h.id ? [geser.x, geser.y] : rumah.taruh[h.id];
          return <button key={h.id} type="button" data-no-tap className={`hiasan ${h.id} ${geser?.id === h.id ? "digeser" : ""}`} style={{ left: x + "%", top: y + "%", zIndex: 2 + Math.round(y) }}
            aria-label={h.nama[bahasa]} aria-pressed={pilih === h.id}
            onClick={() => setPilih(h.id)} onKeyDown={(e) => tombol(e, h.id)}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setPilih(h.id); setKata(""); }}
            onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId) && (geser || Math.abs(e.movementX) + Math.abs(e.movementY) > 0)) setGeser({ id: h.id, ...letak(e) }); }}
            onPointerUp={lepas} onPointerCancel={() => setGeser(null)}><GambarHiasan id={h.id} /></button>;
        })}
      </div>
      <h3>{tr("Hiasan", "Decorations", "裝飾")} · {jumlahHiasan(progress)}/{HIASAN.length}</h3>
      <div className="rak">
        {HIASAN.map((h) => {
          const milik = rumah.punya.includes(h.id);
          return <button key={h.id} type="button" aria-pressed={pilih === h.id} className={milik ? "milik" : madu >= h.harga ? "bisa" : ""} onClick={() => { setPilih(h.id); setKata(""); }}>
            <GambarHiasan id={h.id} /><span>{h.nama[bahasa]}</span>
            <small>{milik ? "✓ " + tr("Milikmu", "Yours", "已擁有") : <><IkonMadu className="h-4 w-4" />{h.harga}</>}</small>
          </button>;
        })}
      </div>
    </div>
    {hiasan && <div className="bee-foot">
      <button className="bee-main" disabled={!punya && kurang > 0} onClick={ambil}>
        {punya ? tampil ? tr("Simpan dulu", "Put away", "先收起來") : tr("Pasang di taman", "Place in the garden", "放進花園")
          : kurang > 0 ? tr(`Kumpulkan ${kurang} madu lagi`, `Earn ${kurang} more honey`, `再收集 ${kurang} 滴蜂蜜`)
          : tr(`Ambil dengan ${hiasan.harga} madu`, `Get it for ${hiasan.harga} honey`, `用 ${hiasan.harga} 滴蜂蜜換取`)}
        {" · "}{hiasan.nama[bahasa]}
      </button>
    </div>}
  </>;
}
