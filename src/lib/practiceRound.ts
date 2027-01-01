import { KATEGORI_OSN, meta, muatPaket, muatSoal } from "../data/bank";
import { catatJawaban, kunciKelompok, mulaiPutaranBaru } from "./progres";
import { acak } from "./util";
import type { Bahasa, Kelas, MetaPaket, Paket, PengaturanSesi, Progres, Soal } from "../types";

// Grade bands in metadata describe the original paper. Use the grade of
// each individual question for both the cards and the playable session.
export function packQuestions(pack: Paket | undefined, grade: Kelas) {
  return pack?.soal.filter(q => q.kelas === grade) ?? [];
}

export function packsForGrade(bank: Paket[], grade: Kelas) {
  return meta.paket.flatMap(pack => {
    const soal = packQuestions(bank.find(p => p.id === pack.id), grade);
    return soal.length ? [{ ...pack, soal, total:soal.length }] : [];
  });
}

export function packTitle(pack: MetaPaket, lang: Bahasa) {
  // Standard papers have a broad grade band after their title.
  return pack.kategori === "standar" ? pack.judul[lang].split(" · ")[0] : pack.judul[lang];
}

// Earlier versions stored all the grades of a paper in one list. The stable
// question IDs let us keep that history and count only the active grade.
export function countInPool(pool: Soal[], ids: string[] = []) {
  const seen = new Set(ids);
  return pool.filter(q => seen.has(q.id)).length;
}

export function matchesPractice(q: Soal, s: PengaturanSesi) {
  if (s.topic && q.topik.id !== s.topic) return false;
  if (s.mode === "osn" || s.focus === "osn") return q.kategori === KATEGORI_OSN;
  return s.tingkat === "campuran" || s.tingkat === q.tingkat;
}

export async function practicePool(s: PengaturanSesi, p: Progres) {
  const review = s.mode === "ulang";
  const pool = s.paket ? packQuestions(await muatPaket(s.paket), s.kelas)
    : (await muatSoal(s.kelas)).filter(q => (review && !s.focus) || matchesPractice(q, s));
  if (!review) return pool;
  const missed = new Set(p.salahIds);
  return pool.filter(q => missed.has(q.id));
}

export function practiceQueue(pool: Soal[], s: PengaturanSesi, p: Progres) {
  if (s.mode === "ulang") return acak(pool);
  const seen = new Set(p.sudahDikerjakan[kunciKelompok(s)]);
  const remaining = pool.filter(q => !seen.has(q.id));
  const next = remaining.length ? remaining : pool;
  const queue = s.mode === "paket" ? next : acak(next);
  return queue.slice(0, s.roundSize ?? queue.length);
}

// Keep a completed set visible until the first answer of the next playthrough.
// A five-question stop or a retry never resets the underlying set.
export function recordPractice(p: Progres, s: PengaturanSesi, pool: Soal[], q: Soal, correct: boolean) {
  const key = kunciKelompok(s);
  const finite = !!s.focus || !!s.paket;
  if (s.mode === "ulang") return catatJawaban(p, q, correct, s.mode, key);
  const saved = p.sudahDikerjakan[key] ?? [];
  const done = s.paket ? countInPool(pool, saved) : saved.length;
  let before = p;
  if (finite && done >= pool.length) {
    const replay = new Set(pool.map(item => item.id));
    const keep = saved.filter(id => !replay.has(id));
    before = { ...p, sudahDikerjakan:{ ...p.sudahDikerjakan, [key]:keep } };
  }
  const next = catatJawaban(before, q, correct, s.mode, key);
  const answered = s.paket ? countInPool(pool, next.sudahDikerjakan[key]) : next.sudahDikerjakan[key].length;
  if (answered < pool.length) return next;
  return finite ? { ...next, poolTuntas: next.poolTuntas + 1 } : mulaiPutaranBaru(next, key, true);
}
