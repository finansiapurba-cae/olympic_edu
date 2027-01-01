import { KATEGORI_OSN, muatPaket, muatSoal } from "../data/bank";
import { catatJawaban, kunciKelompok, mulaiPutaranBaru } from "./progres";
import { acak } from "./util";
import type { PengaturanSesi, Progres, Soal } from "../types";

export function matchesPractice(q: Soal, s: PengaturanSesi) {
  if (s.topic && q.topik.id !== s.topic) return false;
  if (s.mode === "osn" || s.focus === "osn") return q.kategori === KATEGORI_OSN;
  return s.tingkat === "campuran" || s.tingkat === q.tingkat;
}

export async function practicePool(s: PengaturanSesi, p: Progres) {
  const review = s.mode === "ulang";
  const pool = s.paket ? (await muatPaket(s.paket))?.soal ?? []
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
  const replay = finite && s.mode !== "ulang" && (p.sudahDikerjakan[key]?.length ?? 0) >= pool.length;
  const next = catatJawaban(replay ? mulaiPutaranBaru(p, key, false) : p, q, correct, s.mode, key);
  if (s.mode === "ulang" || next.sudahDikerjakan[key].length < pool.length) return next;
  return finite ? { ...next, poolTuntas: next.poolTuntas + 1 } : mulaiPutaranBaru(next, key, true);
}
