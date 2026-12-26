import type { Bahasa, Huruf, Kelas, Progres, Soal, StatusJalur, Teks3, Tingkat } from "../types";
import { AWALAN } from "./mapel";
import { acak } from "./util";

// Jalur belajar ala Duolingo: setiap topik di bank soal menjadi satu unit di jalur. Topik diurutkan dari yang
// paling mudah; tiap topik berisi beberapa pelajaran pendek, satu peti madu, dan ujian topik. Simpul terbuka berurutan.

export const MAKS_HATI = 5;
/** satu hati terisi sendiri setiap 1 jam */
export const MS_PER_HATI = 60 * 60 * 1000;
export const SOAL_UJIAN = 8;
/** ujian gagal bila salah sebanyak ini */
export const BATAS_SALAH_UJIAN = 3;
export const MADU = { pelajaran: 10, sempurna: 5, ulangi: 5, ujian: 20, peti: 20 };
const SOAL_PER_PELAJARAN = 5;
/** Topik dengan latihan tambahan memakai pelajaran yang lebih panjang. */
const SOAL_PELAJARAN_PANJANG = 10;
const UNIT_PER_BAGIAN = 4;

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
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Keep the path a returning learner started, including its free topic and next step. */
export function gradeOneMathOrder(p: Progres): NonNullable<Progres["gradeOneMathOrder"]> {
  if (p.gradeOneMathOrder) return p.gradeOneMathOrder;
  const saved = [p.jalur?.selesai, p.theoryStars, p.theoryRead, p.filmsWatched];
  const hasGradeOneMath = p.perKelas?.["1"]?.dijawab || saved.some(record =>
    Object.keys(record ?? {}).some(id => id.startsWith("K1-"))) || p.daily?.[1]?.ids.some(id => id.startsWith("K1-"));
  return hasGradeOneMath ? "original" : "foundations";
}

const foundations = ["Bilangan", "Penjumlahan", "Pengurangan"];
export function susunJalur(kelas: Kelas, bank: Soal[], order: Progres["gradeOneMathOrder"] = "foundations"): Unit[] {
  // Satu topik = satu unit, urut sesuai kemunculan di bank soal.
  const perTopik = new Map<string, { nama: Teks3; soal: Soal[]; urutan: number }>();
  for (const s of bank) {
    const k = s.topik.id;
    if (!perTopik.has(k)) perTopik.set(k, { nama: s.topik, soal: [], urutan: perTopik.size });
    perTopik.get(k)!.soal.push(s);
  }
  // Topik yang rata-rata soalnya lebih mudah muncul lebih dulu.
  // Latihan tambahan tidak ikut dihitung, supaya urutan topik murid lama tidak berubah.
  const rerata = (xs: Soal[]) => {
    const asli = xs.filter((s) => !s.more);
    return asli.reduce((n, s) => n + URUT_TINGKAT[s.tingkat], 0) / asli.length;
  };
  const topik = [...perTopik.entries()].sort(([, a], [, b]) =>
    Number(!!a.soal[0].extension) - Number(!!b.soal[0].extension)
    || rerata(a.soal) - rerata(b.soal) || a.urutan - b.urutan);
  const beginWithCounting = kelas === 1 && (bank[0]?.mapel ?? "mtk") === "mtk" && order === "foundations";
  if (beginWithCounting) {
    const rank = (name: string) => foundations.includes(name) ? foundations.indexOf(name) : foundations.length;
    topik.sort(([a], [b]) => rank(a) - rank(b));
  }

  return topik.map(([nama, g], i) => {
    const id = `${AWALAN[g.soal[0].mapel ?? "mtk"] || "K"}${kelas}-${slug(nama)}`;
    const urut = [...g.soal].sort((a, b) => URUT_TINGKAT[a.tingkat] - URUT_TINGKAT[b.tingkat]);
    if (beginWithCounting && nama === "Bilangan") {
      const count = (q: Soal) => q.visual?.j === "hitung" && q.tingkat === "mudah" ? Number(q.visual.hasil) : Number.MAX_SAFE_INTEGER;
      urut.sort((a, b) => count(a) - count(b));
    }
    const banyak = Math.max(2, Math.round(urut.length / (g.soal.some((s) => s.more) ? SOAL_PELAJARAN_PANJANG : SOAL_PER_PELAJARAN)));
    const pelajaran: Simpul[] = [];
    for (let p = 0; p < banyak; p++) {
      const dari = Math.round((p * urut.length) / banyak);
      const ke = Math.round(((p + 1) * urut.length) / banyak);
      pelajaran.push({ id: `${id}-p${p + 1}`, jenis: "pelajaran", soal: urut.slice(dari, ke), nomor: p + 1 });
    }
    const simpul: Simpul[] = [...pelajaran];
    simpul.splice(2, 0, { id: `${id}-peti`, jenis: "peti", soal: [], nomor: 0 });
    simpul.push({ id: `${id}-ujian`, jenis: "ujian", soal: g.soal, nomor: 0 });
    return { id, nomor: i + 1, bagian: Math.floor(i / UNIT_PER_BAGIAN) + 1, topik: [g.nama], soal: g.soal, simpul };
  });
}

/** Soal ujian topik: acak, paling banyak SOAL_UJIAN. */
export const soalUjian = (u: Unit) => acak(u.soal).slice(0, SOAL_UJIAN);

export const semuaSimpul = (units: Unit[]) => units.flatMap((u) => u.simpul);

/** Topik lulus bila ujiannya selesai. Pelajaran yang tersisa tetap terbuka sebagai latihan tambahan. */
export const lulus = (u: Unit, j: StatusJalur) => !!j.selesai[u.simpul[u.simpul.length - 1].id];

/** Langkah selesai untuk bunga topik: topik yang lulus selalu mekar penuh. */
export const tumbuh = (u: Unit, j: StatusJalur) =>
  lulus(u, j) ? u.simpul.length : u.simpul.filter((s) => j.selesai[s.id]).length;

/** Simpul berikutnya: yang pertama belum selesai di topik yang belum lulus, lalu latihan yang tersisa. Semua selesai: null. */
export function simpulKini(units: Unit[], j: StatusJalur): string | null {
  const topik = units.find((u) => !lulus(u, j));
  return (topik ? topik.simpul : semuaSimpul(units)).find((s) => !j.selesai[s.id])?.id ?? null;
}

export type StatusSimpul = "selesai" | "kini" | "terbuka" | "terkunci";
/** Ujian terbuka setelah dua pelajaran pertama dan peti, jadi murid yang sudah paham boleh maju lebih cepat. */
const LANGKAH_AWAL = 3;
export function statusSimpul(u: Unit, s: Simpul, j: StatusJalur, kini: string | null): StatusSimpul {
  if (j.selesai[s.id]) return "selesai";
  if (s.id === kini) return "kini";
  if (lulus(u, j)) return "terbuka";
  const ujianSiap = s.jenis === "ujian" && u.simpul.some((x) => x.id === kini)
    && u.simpul.slice(0, LANGKAH_AWAL).every((x) => j.selesai[x.id]);
  return ujianSiap ? "terbuka" : "terkunci";
}

// ---------- Bentuk soal di pelajaran ----------

/** pilih: empat pilihan. ketik: tulis angkanya. tebak: jawaban Bibi benar atau salah? */
export type Bentuk = "pilih" | "ketik" | "tebak";
const ANGKA = /^(\d{1,5})(\s?[^\d\s$.,/:][^\d$]*)?$/;

/** Angka dan satuan jawaban yang bisa diketik, kalau semua pilihan berupa angka dengan satuan yang sama. */
export function jawabanAngka(s: Soal, bahasa: Bahasa) {
  const cocok = Object.values(s.teks[bahasa].pilihan).map((x) => ANGKA.exec(x));
  if (!cocok.every((m) => m && (m[2] ?? "") === (cocok[0]![2] ?? ""))) return null;
  // "Manakah ..." bisa punya beberapa jawaban benar kalau pilihannya tidak terlihat.
  if (/\b(which|of these|smallest|largest|closest)\b/i.test(s.teks.en.pertanyaan)) return null;
  const [, angka, satuan = ""] = ANGKA.exec(s.teks[bahasa].pilihan[s.kunci])!;
  return { angka, satuan: satuan.trim() };
}

/** Bentuk soal menurut urutannya di pelajaran Matematika. Soal yang diulang selalu memakai pilihan biasa. */
export function bentukSoal(s: Soal, urutan: number, total: number): Bentuk {
  if ((s.mapel ?? "mtk") !== "mtk" || total < 8 || urutan >= total) return "pilih";
  if (urutan % 5 === 2) return "tebak";
  if (urutan % 5 === 4 || urutan === 6) return (["id", "en", "zh"] as const).every((b) => jawabanAngka(s, b)) ? "ketik" : "pilih";
  return "pilih";
}

/** Jawaban Bibi untuk soal tebak: kira-kira setengahnya benar, dan selalu sama untuk soal yang sama. */
export function tebakanBibi(s: Soal): Huruf {
  const n = [...s.id].reduce((x, c) => (x * 31 + c.charCodeAt(0)) >>> 0, 7);
  const lain = (["A", "B", "C", "D"] as const).filter((h) => h !== s.kunci);
  return n % 2 ? s.kunci : lain[(n >>> 3) % 3];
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
