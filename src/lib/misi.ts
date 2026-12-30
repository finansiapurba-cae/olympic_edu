import type { Huruf, Kelas, Progres, Soal } from "../types";
import { water } from "./garden";
import { catatHari, jalurDari, tanggalLokal, ubahJalur } from "./jalur";
import { catatJawaban } from "./progres";

/** Tiga langkah kecil setiap hari, bebas urutannya. Tidak ada hukuman kalau terlewat. */
export const TUGAS = ["pelajaran", "kebun", "jelajah"] as const;
export type Tugas = (typeof TUGAS)[number];
export const HADIAH_MISI = 15;
export const MADU_KEBUN = 10;

export type MisiHari = NonNullable<Progres["misi"]>;

export function misiHari(p: Progres, hari = tanggalLokal()): MisiHari {
  return p.misi?.hari === hari ? p.misi : { hari, selesai: [] };
}

export function catatMisi(p: Progres, tugas: Tugas, hari = tanggalLokal()): Progres {
  const m = misiHari(p, hari);
  if (m.selesai.includes(tugas)) return p;
  return { ...p, activities: (p.activities ?? 0) + 1, misi: { ...m, selesai: [...m.selesai, tugas] } };
}

export const tambahMadu = (p: Progres, madu: number) => ubahJalur(p, (j) => ({ ...j, madu: j.madu + madu }));

/** Hadiah hanya bisa dibuka sekali sehari, setelah ketiga langkah selesai. */
export function bukaHadiah(p: Progres, hari = tanggalLokal()): Progres {
  const m = misiHari(p, hari);
  if (m.hadiah || !TUGAS.every((x) => m.selesai.includes(x))) return p;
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
