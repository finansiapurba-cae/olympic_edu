import type { Bahasa, Huruf, Soal } from "../types";
import { labels, needsPicture, pickVaried, translate } from "./bibi";
import { acak } from "./util";

/** Bibi's worked steps for one question of the topic, with exactly one wrong sum. */
export interface KasusLangkah {
  jenis: "langkah";
  id: string;
  soal: Soal;
  /** index of the wrong step */
  salah: number;
  /** left side of the wrong sum, in KaTeX, such as "12 + 3" */
  kiri: string;
  benar: number;
  /** what Bibi wrote */
  tulis: number;
  /** the repairs on offer, in display order */
  pilihan: number[];
}

const BAHASA: Bahasa[] = ["id", "en", "zh"];
/** Fewer steps would make guessing too easy. */
export const LANGKAH_MIN = 3;

/** A page of Bibi's notebook: short questions of the topic with her answers, one of them wrong. */
export interface KasusCatatan {
  jenis: "catatan";
  id: string;
  soal: Soal[];
  /** index of the wrong answer */
  salah: number;
  /** the option Bibi wrote there */
  tulis: Huruf;
  /** the repairs on offer, in display order */
  pilihan: Huruf[];
}
export type Kasus = KasusLangkah | KasusCatatan;
export const KASUS_SERONDE = 3;
const angka = (s: string) => s.replace(/\\times/g, "*").replace(/\\div/g, "/").replace(/:/g, "/").replace(/−/g, "-").replace(/\s+/g, "");

/** Works out + − × ÷ on whole numbers without running text as code. Anything else gives null. */
export function hitungRumus(rumus: string): number | null {
  const teks = angka(rumus);
  const token = teks.match(/\d+|[-+*/()]/g);
  if (!token || token.join("") !== teks) return null;
  let i = 0;
  const faktor = (): number => {
    if (token[i] === "(") {
      i++;
      const n = jumlah();
      return token[i++] === ")" ? n : NaN;
    }
    if (token[i] === "-") {
      i++;
      return -faktor();
    }
    return Number(token[i++] ?? NaN);
  };
  const kali = (): number => {
    let n = faktor();
    while (token[i] === "*" || token[i] === "/") n = token[i++] === "*" ? n * faktor() : n / faktor();
    return n;
  };
  const jumlah = (): number => {
    let n = kali();
    while (token[i] === "+" || token[i] === "-") n = token[i++] === "+" ? n + kali() : n - kali();
    return n;
  };
  const hasil = jumlah();
  return i === token.length && Number.isInteger(hasil) ? hasil : null;
}

const rumusDi = (langkah: string) => [...langkah.matchAll(/\$([^$]+)\$/g)].map((m) => m[1].trim());

/** "12 + 3 = 15" gives ["12 + 3", 15] when it is true and simple enough to check by hand. */
function persamaan(rumus: string): [string, number] | null {
  const bagian = rumus.split("=").map((x) => x.trim());
  if (bagian.length !== 2 || !/^\d{1,4}$/.test(bagian[1]) || !/[-+*/]/.test(angka(bagian[0]).slice(1))) return null;
  const hasil = Number(bagian[1]);
  return hitungRumus(bagian[0]) === hasil ? [bagian[0], hasil] : null;
}

/** Steps shown to the child: the worked solution without "(option A)", which means nothing here. */
export const langkahKasus = (q: Soal, bahasa: Bahasa) =>
  q.teks[bahasa].pembahasan.map((l) => l.replace(/ ?[(（](?:pilihan|option|選項) ?[A-D][)）]/, ""));

function calon(q: Soal) {
  const en = q.teks.en.pembahasan;
  if (en.length < LANGKAH_MIN || BAHASA.some((b) => q.teks[b].pembahasan.length !== en.length)) return [];
  return en.flatMap((langkah, i) => rumusDi(langkah).flatMap((rumus) => {
    const p = persamaan(rumus);
    const sama = p && BAHASA.every((b) => q.teks[b].pembahasan[i].split(`${p[0]} = ${p[1]}$`).length === 2);
    return p && sama ? [{ i, kiri: p[0], hasil: p[1] }] : [];
  }));
}
export const bisaJadiKasus = (q: Soal) => calon(q).length > 0;

/** Slips a child could make: a few off or ten off. Never negative. */
function meleset(hasil: number, kelas: number) {
  const jarak = hasil < 10 ? [1, 2, -1, -2] : kelas < 3 ? [1, -1, 2, -2, 10] : [10, -10, 1, -1, 2, -2];
  return acak(jarak.map((d) => hasil + d).filter((n) => n >= 0)).slice(0, 2);
}

export function kasusLangkah(q: Soal): KasusLangkah | null {
  const c = acak(calon(q))[0];
  if (!c) return null;
  const [tulis, lain] = meleset(c.hasil, q.kelas);
  return { jenis: "langkah", id: q.id, soal: q, salah: c.i, kiri: c.kiri, benar: c.hasil, tulis, pilihan: acak([c.hasil, tulis, lain]) };
}

/** One step, with this value on the right of the sum Bibi got wrong. */
export function tulisLangkah(k: KasusLangkah, i: number, bahasa: Bahasa, nilai: number) {
  const langkah = langkahKasus(k.soal, bahasa)[i];
  return i === k.salah ? langkah.replace(`${k.kiri} = ${k.benar}`, () => `${k.kiri} = ${nilai}`) : langkah;
}

/** Why a repair does not fit, without giving the answer away. */
export function alasanMeleset(k: KasusLangkah, nilai: number, bahasa: Bahasa) {
  const tr = translate(bahasa);
  const ukuran = nilai > k.benar ? tr("terlalu besar", "too big", "太大了") : tr("terlalu kecil", "too small", "太小了");
  const awal = nilai === k.tulis
    ? tr(`Itu masih sama dengan tulisan Bibi. ${nilai} ${ukuran}.`, `That is what Bibi wrote. ${nilai} is ${ukuran}.`, `這和 Bibi 寫的一樣。${nilai} ${ukuran}。`)
    : tr(`${nilai} ${ukuran}.`, `${nilai} is ${ukuran}.`, `${nilai} ${ukuran}。`);
  return awal + tr(" Hitung lagi ", " Work out ", "再算一次 ") + `$${k.kiri}$` + tr(", ya.", " again.", "。");
}

// ---------- Notebook cases: these work for every topic, also without sums ----------

const PANJANG_CATATAN = 170;
/** Short questions that make sense without a picture or a list of options. */
export const bisaJadiCatatan = (q: Soal) => !needsPicture(q)
  && !(/\b(largest|smallest|biggest|closest|best|except|following)\b/i.test(q.teks.en.pertanyaan) && !/\d/.test(q.teks.en.pertanyaan))
  && BAHASA.every((b) => q.teks[b].pertanyaan.length <= PANJANG_CATATAN && !q.teks[b].pertanyaan.includes("\n"));

function kasusCatatan(soal: Soal[]): KasusCatatan {
  const salah = Math.floor(Math.random() * soal.length);
  const { kunci } = soal[salah];
  const [tulis, lain] = acak(labels.filter((h) => h !== kunci));
  return { jenis: "catatan", id: soal[salah].id, soal, salah, tulis, pilihan: acak([kunci, tulis, lain]) };
}

const NILAI = /^(?:Rp ?)?\$?(-?\d[\d.,{}]*)\$?(?: ?[^\d\s/$]+)?$/;
/** The number in an option such as "46 cm²" or "Rp4.500", or NaN for anything else. */
function nilaiPolos(x: string) {
  const n = NILAI.exec(x)?.[1].replace(/[{}]/g, "") ?? "";
  if (/^-?\d{1,3}([.,]\d{3})+$/.test(n)) return Number(n.replace(/[.,]/g, ""));
  return n ? Number(n.replace(",", ".")) : NaN;
}
const digit = (x: string) => x.replace(/[^\d]/g, "");

/** Why this answer does not fit the question. The right answer itself is never named. */
export function alasanCatatan(k: KasusCatatan, pilih: Huruf, bahasa: Bahasa) {
  const tr = translate(bahasa);
  const q = k.soal[k.salah], teks = q.teks[bahasa];
  const benar = teks.pilihan[q.kunci];
  const [a, b] = [nilaiPolos(teks.pilihan[pilih]), nilaiPolos(benar)];
  const sama = pilih === k.tulis ? tr("Itu masih sama dengan tulisan Bibi. ", "That is what Bibi wrote. ", "這和 Bibi 寫的一樣。") : "";
  const ukuran = Number.isNaN(a) || Number.isNaN(b) ? tr("Jawaban itu belum cocok dengan soalnya. ", "That does not fit the question. ", "這個答案不符合題目。")
    : a > b ? tr("Angka itu terlalu besar. ", "That number is too big. ", "這個數太大了。") : tr("Angka itu terlalu kecil. ", "That number is too small. ", "這個數太小了。");
  const petunjuk = teks.pembahasan.slice(0, -1).find((l) => !l.includes(benar)
    && !(digit(benar) && l.replace(/[.,{}](?=[\d}])/g, "").split(/\D+/).includes(digit(benar))));
  return sama + ukuran + (petunjuk ?? tr("Baca lagi soalnya pelan-pelan.", "Read the question again slowly.", "慢慢地再讀一次題目。"));
}

/** Three cases from the topic: up to two with worked steps, the others from the notebook. */
export function rencanaKasus(pool: Soal[], kelas: number, baruSaja: (id: string) => boolean): Kasus[] {
  const lama = (q: Soal) => baruSaja(q.id);
  const catatan = pool.filter(bisaJadiCatatan);
  const baris = kelas < 3 ? 3 : 4;
  const cukup = catatan.length >= baris;
  const langkah = pickVaried(pool.filter(bisaJadiKasus), cukup ? 2 : KASUS_SERONDE, lama);
  const jenis = new Set(langkah.map((q) => q.teks.en.pertanyaan.replace(/\d+/g, "#")));
  const pakai = cukup && jenis.size < 2 ? langkah.slice(0, 1) : langkah;
  const kasus: Kasus[] = pakai.map((q) => kasusLangkah(q)!);
  const terpakai = new Set<string>();
  while (cukup && kasus.length < KASUS_SERONDE) {
    const soal = pickVaried(catatan, baris, (q) => lama(q) || terpakai.has(q.id));
    soal.forEach((q) => terpakai.add(q.id));
    kasus.unshift(kasusCatatan(acak(soal)));
  }
  return kasus;
}
