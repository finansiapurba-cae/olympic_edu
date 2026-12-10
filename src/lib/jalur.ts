import type { Kelas, Progres, Soal, StatusJalur, Teks3, Tingkat } from "../types";
import { acak } from "./util";

// Jalur belajar ala Duolingo: soal satu kelas dikelompokkan per topik menjadi beberapa "Topik" (unit),
// tiap topik berisi pelajaran pendek, satu peti madu, dan ujian topik. Simpul terbuka berurutan.

export const MAKS_HATI = 5;
/** satu hati terisi sendiri setiap 1 jam */
export const MS_PER_HATI = 60 * 60 * 1000;
export const SOAL_UJIAN = 8;
/** ujian gagal bila salah sebanyak ini */
export const BATAS_SALAH_UJIAN = 3;
export const MADU = { pelajaran: 10, sempurna: 5, ulangi: 5, ujian: 20, peti: 20 };
const MIN_SOAL_TOPIK = 9;
const UNIT_PER_BAGIAN = 3;

export type JenisSimpul = "pelajaran" | "peti" | "ujian";
export interface Simpul {
  id: string;
  jenis: JenisSimpul;
  soal: Soal[];
  /** nomor pelajaran di topik ini (1, 2, ...) */
  nomor: number;
}
export interface Unit {
  id: string;
  nomor: number;
  bagian: number;
  topik: Teks3[];
  soal: Soal[];
  simpul: Simpul[];
}

const URUT_TINGKAT: Record<Tingkat, number> = { mudah: 0, sedang: 1, sulit: 2 };

export function susunJalur(kelas: Kelas, bank: Soal[]): Unit[] {
  // Topik sesuai urutan kemunculan di bank soal.
  const perTopik = new Map<string, { nama: Teks3; soal: Soal[] }>();
  for (const s of bank) {
    const k = s.topik.id;
    if (!perTopik.has(k)) perTopik.set(k, { nama: s.topik, soal: [] });
    perTopik.get(k)!.soal.push(s);
  }
  // Gabungkan topik berurutan sampai cukup soal untuk satu unit.
  const kelompok: { topik: Teks3[]; soal: Soal[] }[] = [];
  let kini: { topik: Teks3[]; soal: Soal[] } = { topik: [], soal: [] };
  for (const { nama, soal } of perTopik.values()) {
    kini.topik.push(nama);
    kini.soal.push(...soal);
    if (kini.soal.length >= MIN_SOAL_TOPIK) {
      kelompok.push(kini);
      kini = { topik: [], soal: [] };
    }
  }
  if (kini.soal.length) {
    const akhir = kelompok[kelompok.length - 1];
    if (akhir && kini.soal.length < 6) {
      akhir.topik.push(...kini.topik);
      akhir.soal.push(...kini.soal);
    } else kelompok.push(kini);
  }

  return kelompok.map((g, i) => {
    const id = `K${kelas}-u${i + 1}`;
    const urut = [...g.soal].sort((a, b) => URUT_TINGKAT[a.tingkat] - URUT_TINGKAT[b.tingkat]);
    const banyak = Math.max(2, Math.round(urut.length / 5));
    const pelajaran: Simpul[] = [];
    for (let p = 0; p < banyak; p++) {
      const dari = Math.round((p * urut.length) / banyak);
      const ke = Math.round(((p + 1) * urut.length) / banyak);
      pelajaran.push({ id: `${id}-p${p + 1}`, jenis: "pelajaran", soal: urut.slice(dari, ke), nomor: p + 1 });
    }
    const simpul: Simpul[] = [...pelajaran];
    simpul.splice(Math.min(2, simpul.length), 0, { id: `${id}-peti`, jenis: "peti", soal: [], nomor: 0 });
    simpul.push({ id: `${id}-ujian`, jenis: "ujian", soal: g.soal, nomor: 0 });
    return { id, nomor: i + 1, bagian: Math.floor(i / UNIT_PER_BAGIAN) + 1, topik: g.topik, soal: g.soal, simpul };
  });
}

/** Soal ujian topik: acak, paling banyak SOAL_UJIAN. */
export const soalUjian = (u: Unit) => acak(u.soal).slice(0, SOAL_UJIAN);

export const semuaSimpul = (units: Unit[]) => units.flatMap((u) => u.simpul);

/** Simpul pertama yang belum selesai (yang sedang dikerjakan). Semua selesai: null. */
export function simpulKini(units: Unit[], j: StatusJalur): string | null {
  return semuaSimpul(units).find((s) => !j.selesai[s.id])?.id ?? null;
}

export function statusSimpul(units: Unit[], j: StatusJalur, id: string): "selesai" | "kini" | "terkunci" {
  if (j.selesai[id]) return "selesai";
  return simpulKini(units, j) === id ? "kini" : "terkunci";
}

// ---------- Status pemain: hati, madu, hari beruntun ----------

export function tanggalLokal(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
const kemarin = (d = new Date()) => tanggalLokal(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1));

export function jalurBaru(): StatusJalur {
  return { selesai: {}, madu: 0, hati: MAKS_HATI, hatiSejak: Date.now(), hari: 0, hariTerbaik: 0, hariTerakhir: "" };
}

/** Status jalur dengan hati yang sudah terisi sesuai waktu yang berlalu. */
export function jalurDari(p: Progres, kini = Date.now()): StatusJalur {
  const j = { ...jalurBaru(), ...p.jalur };
  if (j.hati >= MAKS_HATI) return { ...j, hati: MAKS_HATI };
  const tambah = Math.floor((kini - j.hatiSejak) / MS_PER_HATI);
  if (tambah <= 0) return j;
  const hati = Math.min(MAKS_HATI, j.hati + tambah);
  return { ...j, hati, hatiSejak: hati >= MAKS_HATI ? kini : j.hatiSejak + tambah * MS_PER_HATI };
}

/** Hari beruntun yang ditampilkan: 0 bila sudah lewat sehari tanpa belajar. */
export function hariTampil(j: StatusJalur) {
  return j.hariTerakhir === tanggalLokal() || j.hariTerakhir === kemarin() ? j.hari : 0;
}

/** Milidetik sampai hati berikutnya terisi (0 bila penuh). */
export function sisaMsHati(j: StatusJalur, kini = Date.now()) {
  if (j.hati >= MAKS_HATI) return 0;
  return Math.max(0, j.hatiSejak + MS_PER_HATI - kini);
}

export function ubahJalur(p: Progres, fn: (j: StatusJalur) => StatusJalur): Progres {
  return { ...p, jalur: fn(jalurDari(p)) };
}

export function kurangiHati(j: StatusJalur): StatusJalur {
  if (j.hati <= 0) return j;
  // Hitungan waktu isi ulang dimulai saat hati pertama berkurang dari penuh.
  return { ...j, hati: j.hati - 1, hatiSejak: j.hati >= MAKS_HATI ? Date.now() : j.hatiSejak };
}

export function tambahHati(j: StatusJalur, n = 1): StatusJalur {
  const hati = Math.min(MAKS_HATI, j.hati + n);
  return { ...j, hati, hatiSejak: hati >= MAKS_HATI ? Date.now() : j.hatiSejak };
}

/** Catat belajar hari ini untuk hari beruntun. */
export function catatHari(j: StatusJalur): StatusJalur {
  const hari = tanggalLokal();
  if (j.hariTerakhir === hari) return j;
  const n = j.hariTerakhir === kemarin() ? j.hari + 1 : 1;
  return { ...j, hari: n, hariTerbaik: Math.max(j.hariTerbaik, n), hariTerakhir: hari };
}

export function selesaikanSimpul(j: StatusJalur, id: string, madu: number): StatusJalur {
  return catatHari({ ...j, madu: j.madu + madu, selesai: { ...j.selesai, [id]: (j.selesai[id] ?? 0) + 1 } });
}

/** Soal untuk latihan isi hati: soal yang pernah salah di kelas ini, kalau tidak ada soal dari pelajaran yang sudah selesai. */
export function soalLatihanHati(units: Unit[], j: StatusJalur, salahIds: string[], banyak = 5): Soal[] {
  const semua = units.flatMap((u) => u.soal);
  const salah = new Set(salahIds);
  const dariSalah = acak(semua.filter((s) => salah.has(s.id)));
  if (dariSalah.length >= banyak) return dariSalah.slice(0, banyak);
  const sudah = acak(units.flatMap((u) => u.simpul.filter((s) => j.selesai[s.id]).flatMap((s) => s.soal)).filter((s) => !salah.has(s.id)));
  const isi = [...dariSalah, ...sudah];
  if (isi.length < banyak) isi.push(...acak(units[0]?.soal ?? []).filter((s) => !isi.includes(s)));
  return isi.slice(0, banyak);
}
