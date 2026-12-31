import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import type { Unit } from "../lib/jalur";
import { badgeSejak, idGame, selesaiGame, type HasilPermainan, type Permainan } from "../lib/permainan";
import { kendaraanBaru } from "../lib/terbang";
import type { NamaGame } from "../config/games";
import type { Huruf, Kelas, Mapel, Progres, Soal } from "../types";
import type { Kegiatan } from "./Activities";
import { BibiNaik } from "./GambarTerbang";
import Ikon from "./Ikon";
import IkonBadge from "./IkonBadge";
import Lebah, { IkonMadu } from "./Lebah";
import "./Permainan.css";

/** Everything a game needs from the learning page, so games look the same wherever they open. */
export interface DuniaGame {
  progress: Progres;
  update: (fn: (p: Progres) => Progres) => void;
  grade: Kelas;
  subject: Mapel;
  /** the topic being practised */
  unit?: Unit;
  /** topics already passed, for variety */
  lewat: Unit[];
  onJawab?: (soal: Soal, pilihan: Huruf, benar: boolean) => void;
  buka: (k: Kegiatan, unit?: Unit) => void;
}
const Dunia = createContext<DuniaGame | null>(null);
export const PenyediaGame = Dunia.Provider;
export const useGame = () => {
  const dunia = useContext(Dunia);
  if (!dunia) throw new Error("A game needs PenyediaGame");
  return dunia;
};

type Laporan = Omit<Permainan, "id" | "game" | "kelas" | "mapel" | "durasiDetik">;
const DURASI_MAKS = 1800;

/** Times one game and saves its result once. */
export function useSesiGame(game: NamaGame) {
  const { progress, update, grade, subject } = useGame();
  const baru = () => ({ id: idGame(), mulai: performance.now(), badge: progress.badge });
  const sesi = useRef<ReturnType<typeof baru>>();
  sesi.current ??= baru();
  return {
    mulai: () => { sesi.current = baru(); },
    selesai: (l: Laporan): HasilPermainan => {
      const g: Permainan = { ...l, id: sesi.current!.id, game, kelas: grade, mapel: subject,
        durasiDetik: Math.min(DURASI_MAKS, (performance.now() - sesi.current!.mulai) / 1000) };
      update((p) => selesaiGame(p, g).progres);
      return selesaiGame(progress, g).hasil;
    },
    badge: badgeSejak(sesi.current.badge, progress),
  };
}

export function Bintang({ jumlah, dari = 3, besar }: { jumlah: number; dari?: number; besar?: boolean }) {
  const tr = translate(useBahasa().bahasa);
  return <span className={"bintang-game" + (besar ? " besar" : "")} role="img"
    aria-label={tr(`${jumlah} dari ${dari} bintang`, `${jumlah} of ${dari} stars`, `${dari} 顆星中的 ${jumlah} 顆`)}>
    {Array.from({ length: dari }, (_, i) => <svg key={i} viewBox="0 0 24 24" className={i < jumlah ? "ada" : ""} style={{ animationDelay: i * 180 + "ms" }} aria-hidden="true">
      <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>)}
  </span>;
}

const tenang = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The honey counter, with new drops flying in. */
export function MaduMasuk({ sebelum, sesudah, dapat }: { sebelum: number; sesudah: number; dapat: number }) {
  const { t } = useBahasa();
  const [isi, setIsi] = useState(() => (tenang() ? sesudah : sebelum));
  useEffect(() => {
    if (isi >= sesudah) return;
    const timer = window.setTimeout(() => setIsi(isi + 1), isi === sebelum ? 750 : 170);
    return () => window.clearTimeout(timer);
  }, [isi, sebelum, sesudah]);
  return <div className="madu-masuk">
    <strong className="madu-dapat" role="status">{dapat ? `+${dapat} ${t.jalurMadu.toLowerCase()}` : t.jalurMadu}</strong>
    <span className="madu-terbang" aria-hidden="true">{Array.from({ length: Math.min(dapat, 8) }, (_, i) =>
      <i key={i} style={{ animationDelay: i * 170 + "ms" }}><IkonMadu className="h-6 w-6" /></i>)}</span>
    <span className={"madu-hitung" + (isi > sebelum ? " naik" : "")} key={isi}><IkonMadu className="h-6 w-6" /><span aria-hidden="true">{isi}</span>
      <span className="sr-only">{t.jalurMadu} {sesudah}</span></span>
  </div>;
}

interface Langkah { label: string; onClick: () => void }

/** Honey, best result, new badges and a way to spend the honey. */
export function Hadiah({ hasil, badge, terbaik, onKendaraan }: { hasil: HasilPermainan; badge: ReturnType<typeof badgeSejak>; terbaik?: string; onKendaraan?: () => void }) {
  const { bahasa, t } = useBahasa();
  const tr = translate(bahasa);
  const { progress, buka } = useGame();
  const kendaraan = kendaraanBaru(progress);
  return <>
    <MaduMasuk key={hasil.sebelum + "-" + hasil.sesudah} sebelum={hasil.sebelum} sesudah={hasil.sesudah} dapat={hasil.madu} />
    {hasil.penuh && <p className="hasil-penuh">{tr("Madu dari permainan ini sudah penuh untuk hari ini. Pelajaran masih memberi madu, lho!",
      "You have collected all of today’s honey from this game. Lessons still give you more!", "今天這個遊戲的蜂蜜已經收滿了。上課還可以得到更多蜂蜜！")}</p>}
    {terbaik && <p className={"hasil-terbaik" + (hasil.rekor ? " rekor" : "")}>
      <span aria-hidden="true">{hasil.rekor ? "🎉" : "🏅"}</span>
      {hasil.rekor ? tr("Rekor baru! ", "New best! ", "新紀錄！") : tr("Hasil terbaikmu: ", "Your best: ", "你的最佳成績：")}{terbaik}
    </p>}
    {badge.map((b) => <div className="hasil-badge" key={b.id} role="status">
      <IkonBadge badge={b} aktif kecil />
      <span><small>{t.badgeBaru}</small><strong>{t.badge[b.id][0]}</strong>{t.badge[b.id][1]}</span>
    </div>)}
    {kendaraan && <button type="button" className="hasil-rumah" onClick={onKendaraan ?? (() => buka("fly"))}>
      <BibiNaik naik={kendaraan.id} />
      <span>{tr("Madumu cukup untuk", "You can now get", "你的蜂蜜可以換")} <b>{kendaraan.nama[bahasa]}</b><small>{tr("Kendaraan untuk terbang ke bulan", "A ride for flying to the moon", "飛向月球的坐騎")}</small></span>
      <Ikon nama="maju" tebal={3} />
    </button>}
  </>;
}

/** The end of every game: what was earned, the best result, and one clear next step. */
export function HasilGame({ hasil, judul, isi, terbaik, badge, utama, kedua, bintang = true, gambar, onKendaraan, children }: {
  hasil: HasilPermainan;
  judul: string;
  isi: string;
  /** the best result in words */
  terbaik: string;
  badge: ReturnType<typeof badgeSejak>;
  utama: Langkah;
  kedua?: Langkah;
  bintang?: boolean;
  gambar?: ReactNode;
  /** where the offer of a new ride leads; the flying game shows its own garage */
  onKendaraan?: () => void;
  children?: ReactNode;
}) {
  const tombol = useRef<HTMLButtonElement>(null);
  useEffect(() => { tombol.current?.focus({ preventScroll: true }); }, []);
  return <>
    <div className="bee-scroll hasil-game">
      <div className="hasil-atas" role="status">
        {gambar ?? <Lebah ukuran={104} className="hasil-lebah" />}
        {bintang && <Bintang jumlah={hasil.bintang} besar />}
        <h3>{judul}</h3>
        <p>{isi}</p>
      </div>
      <Hadiah hasil={hasil} badge={badge} terbaik={terbaik} onKendaraan={onKendaraan} />
      {children}
    </div>
    <div className="bee-foot hasil-kaki">
      {kedua && <button type="button" className="bee-soft" onClick={kedua.onClick}>{kedua.label}</button>}
      <button type="button" ref={tombol} className="bee-main" onClick={utama.onClick}>{utama.label}<Ikon nama="maju" tebal={3} /></button>
    </div>
  </>;
}

/** A small burst for a right answer. Purely decorative. */
export function Percikan() {
  return <span className="percikan" aria-hidden="true">{Array.from({ length: 10 }, (_, i) =>
    <i key={i} style={{ "--sudut": i * 36 + "deg", "--warna": ["#ffc53d", "#36b5fb", "#ff6687", "#36b86a", "#935cf7"][i % 5] } as React.CSSProperties} />)}</span>;
}
