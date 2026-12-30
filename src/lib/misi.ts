import { HADIAH_MISI, MADU_KEBUN } from "../config/games";
import type { Huruf, Kelas, Mapel, Progres, Soal } from "../types";
import { isSains } from "./mapel";
import { water } from "./garden";
import { catatHari, jalurDari, tanggalLokal, ubahJalur } from "./jalur";
import { catatJawaban } from "./progres";

export { HADIAH_MISI, MADU_KEBUN };

/** Tiga langkah kecil setiap hari, bebas urutannya. Langkah ketiga berbeda di tiap pelajaran. */
export type Jelajah = "jelajah:detektif" | "jelajah:percobaan" | "jelajah:cerita";
export type Tugas = "pelajaran" | "kebun" | Jelajah;
export const jelajahUntuk = (m: Mapel): Jelajah => (isSains(m) ? "jelajah:percobaan" : m === "mtk" ? "jelajah:detektif" : "jelajah:cerita");
export const tugasUntuk = (m: Mapel): Tugas[] => ["pelajaran", "kebun", jelajahUntuk(m)];

export type MisiHari = NonNullable<Progres["misi"]>;

export function misiHari(p: Progres, hari = tanggalLokal()): MisiHari {
  return p.misi?.hari === hari ? p.misi : { hari, selesai: [] };
}

/** Versi lama hanya menyimpan "jelajah" untuk semua pelajaran; centang hari itu tetap berlaku. */
export const misiSelesai = (m: MisiHari, tugas: Tugas) =>
  m.selesai.includes(tugas) || (tugas.startsWith("jelajah") && m.selesai.includes("jelajah"));

/** Hadiah siap setelah pelajaran, kebun, dan satu kegiatan jelajah dari pelajaran mana pun. */
export const misiTuntas = (m: MisiHari) =>
  m.selesai.includes("pelajaran") && m.selesai.includes("kebun") && m.selesai.some((x) => x.startsWith("jelajah"));

export function catatMisi(p: Progres, tugas: Tugas, hari = tanggalLokal()): Progres {
  const m = misiHari(p, hari);
  if (m.selesai.includes(tugas)) return p;
  return { ...p, activities: (p.activities ?? 0) + 1, misi: { ...m, selesai: [...m.selesai, tugas] } };
}

export const tambahMadu = (p: Progres, madu: number) => ubahJalur(p, (j) => ({ ...j, madu: j.madu + madu }));

/** Hadiah hanya bisa dibuka sekali sehari, setelah ketiga langkah selesai. */
export function bukaHadiah(p: Progres, hari = tanggalLokal()): Progres {
  const m = misiHari(p, hari);
  if (m.hadiah || !misiTuntas(m)) return p;
  return tambahMadu({ ...p, activities: (p.activities ?? 0) + 1, misi: { ...m, hadiah: true } }, HADIAH_MISI);
}

/** Jawaban Kebun Harian: dicatat seperti jawaban pelajaran; hari beruntun dan madu setelah enam soal. */
export function jawabKebun(p: Progres, kelas: Kelas, hari: string, soal: Soal[], i: number, pilihan: Huruf): Progres {
  const w = water(p, kelas, hari, soal, i, pilihan);
  if (w === p) return p;
  const n = { ...catatJawaban(p, soal[i], pilihan === soal[i].kunci, "ulang", "", hari), daily: w.daily, review: w.review, activities: w.activities };
  return i === soal.length - 1 ? catatMisi(tambahMadu(ubahJalur(n, catatHari), MADU_KEBUN), "kebun") : n;
}

export const sisaMadu = (p: Progres) => Math.max(0, jalurDari(p).madu - (p.rumah?.dipakai ?? 0));
