import type { Kelas, Soal } from "../../types";
import { buildKelas, makeRng, type Templat } from "../../../scripts/soal/lib.mjs";
import latihan from "../../../scripts/soal/latihan.mjs";
import { trailPractice } from "./mathTrails";

// Extra Math practice for the map. The questions are worked out on the device from the same
// templates as the original bank, always with the same seeds, so an id always means the same
// question. scripts/check-courses.mjs checks every question and guards against accidental changes.

/** Each topic grows to this many questions if its numbers allow it: six lessons of ten. */
export const SOAL_PER_TOPIK = 60;

const templates: Record<Kelas, () => Promise<{ default: Templat[] }[]>> = {
  1: () => Promise.all([import("../../../scripts/soal/kelas1.mjs"), import("../../../scripts/soal/tambah-kelas1.mjs")]),
  2: () => Promise.all([import("../../../scripts/soal/kelas2.mjs"), import("../../../scripts/soal/tambah-kelas2.mjs")]),
  3: () => Promise.all([import("../../../scripts/soal/kelas3.mjs"), import("../../../scripts/soal/tambah-kelas3.mjs")]),
  4: () => Promise.all([import("../../../scripts/soal/kelas4.mjs"), import("../../../scripts/soal/tambah-kelas4.mjs")]),
  5: () => Promise.all([import("../../../scripts/soal/kelas5.mjs"), import("../../../scripts/soal/tambah-kelas5.mjs")]),
  6: () => Promise.all([import("../../../scripts/soal/kelas6.mjs"), import("../../../scripts/soal/tambah-kelas6.mjs")]),
};

const key = (s: string) => s.replace(/\s+/g, " ").toLowerCase();
// The templates always write plurals: "1 cats" becomes "1 cat".
const one = (s: string) => s.replace(/(?<![\d.,/:]\s?)\b1 (year|ten|one|cat|chicken|bird|hundred|minute|hour|marble|goat|day|week|part|tenth|litre|unit)s\b/g, "1 $1")
  .replace(/(?<![\d.,/:]\s?)\b1 candies\b/g, "1 candy").replace(/(?<![\d.,/:]\s?)\b1 boxes\b/g, "1 box");
function singular(q: Soal): Soal {
  const { pertanyaan, pilihan, pembahasan, ...rest } = q.teks.en;
  const { A, B, C, D } = pilihan;
  return { ...q, teks: { ...q.teks, en: { ...rest, pertanyaan: one(pertanyaan),
    pilihan: { A: one(A), B: one(B), C: one(C), D: one(D) }, pembahasan: pembahasan.map(one) } } };
}
const two = (n: number) => String(n).padStart(2, "0");

export async function morePractice(kelas: Kelas, bank: Soal[]): Promise<Soal[]> {
  const all = [...(await templates[kelas]()).flatMap(m => m.default), ...latihan[kelas]];
  const seen = new Set(bank.map(q => key(q.teks.id.pertanyaan)));
  const have = new Map<string, number>();
  for (const q of bank) have.set(q.topik.id, (have.get(q.topik.id) ?? 0) + 1);
  const topics = [...new Set(all.map(t => t.topik[0]))];

  const fromTemplates = topics.flatMap((topic, t) => {
    const need = SOAL_PER_TOPIK - (have.get(topic) ?? 0);
    // Every template makes a pile. Taking one from each in turn keeps a lesson varied.
    const mine = all.filter(x => x.topik[0] === topic);
    const pick = (size: number) => {
      const piles = mine.map((x, i) =>
        buildKelas(kelas, [{ ...x, n: 0 }], 900000 + kelas * 10007 + t * 101 + i, { ekstra: size, hindari: seen }));
      const picked = new Map<string, Soal>();
      for (let row = 0; picked.size < need && piles.some(p => p.length > row); row++) {
        for (const q of piles.flatMap(p => p[row] ?? [])) {
          const text = key(q.teks.id.pertanyaan);
          if (picked.size < need && !picked.has(text)) picked.set(text, q);
        }
      }
      return picked;
    };
    // Small piles are usually enough, and quicker on a phone.
    const small = pick(Math.ceil(need / mine.length) + 2);
    const chosen = small.size < need ? pick(need) : small;
    for (const text of chosen.keys()) seen.add(text);
    const picked = [...chosen.values()].map(singular);
    return picked.map((q, i): Soal => ({ ...q, id: `K${kelas}-M${two(t + 1)}${two(i + 1)}`, more: true }));
  });

  const r = makeRng(700000 + kelas);
  const fromTrails = trailPractice(kelas, r.int).flatMap(({ topik, next }, t) => {
    const need = SOAL_PER_TOPIK - (have.get(topik.id) ?? 0);
    const picked: Soal[] = [];
    for (let tries = 0; picked.length < need && tries < 1500; tries++) {
      const q = next();
      if (seen.has(key(q.teks.id.pertanyaan))) continue;
      seen.add(key(q.teks.id.pertanyaan));
      const n = picked.length + 1;
      picked.push({ ...q, id: `K${kelas}-N${two(t + 1)}${two(n)}`, tingkat: n <= need / 2 ? "sedang" : "sulit", more: true });
    }
    return picked;
  });
  return [...fromTemplates, ...fromTrails];
}
