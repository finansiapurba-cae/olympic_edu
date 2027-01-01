import { reportStorageFailure } from "./storageHealth";
import { AWALAN } from "./mapel";
import { answerHistory } from "./garden";
import { tanggalLokal } from "./jalur";
import type { Kelas, ModeSesi, PengaturanSesi, Progres, RiwayatSesi, Soal, Tingkat } from "../types";

const KUNCI = "kms-progres-v1";
export const POIN: Record<Tingkat, number> = { mudah: 10, sedang: 20, sulit: 30 };
export const MAKS_RIWAYAT = 200;

export function progresBaru(nama = ""): Progres {
  return {
    versi: 1,
    nama,
    totalDijawab: 0,
    totalBenar: 0,
    totalSalah: 0,
    totalDilewati: 0,
    skor: 0,
    waktuDetik: 0,
    streak: 0,
    streakTerbaik: 0,
    benarSulit: 0,
    diperbaiki: 0,
    simulasiSelesai: 0,
    sesiSempurna: 0,
    poolTuntas: 0,
    kelasDicoba: [],
    sudahDikerjakan: {},
    salahIds: [],
    riwayat: [],
    badge: {},
    perKelas: {},
    perTingkat: { mudah: { dijawab: 0, benar: 0 }, sedang: { dijawab: 0, benar: 0 }, sulit: { dijawab: 0, benar: 0 } },
  };
}

/** akun: id akun yang masuk, agar progres beberapa murid di satu perangkat tidak tercampur. */
export const kunciUntuk = (akun?: string) => (akun ? `${KUNCI}:${akun}` : KUNCI);

// Store the sync marker atomically with its progress, never in the Supabase payload.
// A null base means "confirmed no row". An absent base is an older, unverified save.
export type SyncMarker = { base?: string | null; dirty: boolean };
export type LocalSave = { progress: Progres; sync?: SyncMarker };
const unreadable = new Set<string>();

export function readSave(akun?: string): LocalSave {
  const key = kunciUntuk(akun);
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return { progress: progresBaru() };
    const { _sync, ...data } = JSON.parse(raw) as Progres & { _sync?: SyncMarker };
    if (data.versi !== 1) throw new Error("Unsupported progress");
    return { progress: { ...progresBaru(), ...data }, sync: _sync };
  } catch {
    // Prevent a failed read or an unsupported save from being replaced with a blank one.
    unreadable.add(key);
    reportStorageFailure();
    return { progress: progresBaru() };
  }
}

export function muatProgres(akun?: string): Progres {
  return readSave(akun).progress;
}

export function simpanProgres(p: Progres, akun?: string, sync?: SyncMarker) {
  const key = kunciUntuk(akun);
  if (unreadable.has(key)) return false;
  try {
    localStorage.setItem(key, JSON.stringify(sync ? { ...p, _sync: sync } : p));
    return true;
  } catch {
    reportStorageFailure();
    return false;
  }
}

/** Kunci kelompok soal untuk mencatat putaran: soal tidak diulang sebelum kelompok ini habis. */
export function kunciKelompok(s: Pick<PengaturanSesi, "kelas" | "tingkat" | "mode" | "paket" | "topic" | "focus">) {
  if (s.paket) return "paket-" + s.paket;
  const group = s.kelas + "-" + (s.mode === "osn" || s.focus === "osn" ? "osn" : s.tingkat);
  return s.topic ? group + ":" + s.topic : group;
}

/** Migrate the previous week once, before the first new attempt overwrites a garden.
 * New answers count on the day they were checked, even if a lesson ends later. */
export function practiceDays(p: Progres): Record<string, number> {
  if (p.practiceDays) return p.practiceDays;
  const days: Record<string, number> = {};
  for (const r of p.riwayat) {
    const day = tanggalLokal(new Date(r.tanggal));
    days[day] = (days[day] ?? 0) + r.dijawab;
  }
  for (const garden of Object.values(p.daily ?? {})) {
    if (garden) days[garden.day] = (days[garden.day] ?? 0) + garden.picks.length;
  }
  return days;
}

export function catatJawaban(p: Progres, soal: Soal, benar: boolean, mode: ModeSesi, kelompok: string, day = tanggalLokal()): Progres {
  const n: Progres = structuredClone(p);
  n.totalDijawab++;
  const days = practiceDays(n);
  days[day] = (days[day] ?? 0) + 1;
  n.practiceDays = Object.fromEntries(Object.keys(days).sort().slice(-7).map(date => [date, days[date]]));
  if (/^[KCEBHP]\d-/.test(soal.id)) n.review = answerHistory(p, soal.id, benar);
  // Independent totals for each subject and grade.
  const k = AWALAN[soal.mapel ?? "mtk"] + soal.kelas;
  n.perKelas[k] = n.perKelas[k] ?? { dijawab: 0, benar: 0 };
  n.perKelas[k].dijawab++;
  n.perTingkat[soal.tingkat].dijawab++;
  if (!n.kelasDicoba.includes(soal.kelas)) n.kelasDicoba.push(soal.kelas);

  const pernahSalah = n.salahIds.includes(soal.id);
  if (benar) {
    n.totalBenar++;
    n.perKelas[k].benar++;
    n.perTingkat[soal.tingkat].benar++;
    n.skor += POIN[soal.tingkat];
    n.streak++;
    n.streakTerbaik = Math.max(n.streakTerbaik, n.streak);
    if (soal.tingkat === "sulit") n.benarSulit++;
    if (pernahSalah) {
      n.salahIds = n.salahIds.filter((id) => id !== soal.id);
      n.diperbaiki++;
    }
  } else {
    n.totalSalah++;
    n.streak = 0;
    if (!pernahSalah) n.salahIds.push(soal.id);
  }

  if (mode !== "ulang") {
    const daftar = n.sudahDikerjakan[kelompok] ?? [];
    if (!daftar.includes(soal.id)) daftar.push(soal.id);
    n.sudahDikerjakan[kelompok] = daftar;
  }
  return n;
}

export function catatLewati(p: Progres): Progres {
  return { ...p, totalDilewati: p.totalDilewati + 1 };
}

export function mulaiPutaranBaru(p: Progres, kelompok: string, tuntas: boolean): Progres {
  return {
    ...p,
    sudahDikerjakan: { ...p.sudahDikerjakan, [kelompok]: [] },
    poolTuntas: p.poolTuntas + (tuntas ? 1 : 0),
  };
}

export function simpanSesi(p: Progres, r: RiwayatSesi): Progres {
  return {
    ...p,
    riwayat: [r, ...p.riwayat].slice(0, MAKS_RIWAYAT),
    waktuDetik: p.waktuDetik + r.durasiDetik,
    simulasiSelesai: p.simulasiSelesai + (r.mode === "simulasi" && r.dijawab >= 5 ? 1 : 0),
    sesiSempurna: p.sesiSempurna + (r.dijawab >= 10 && r.salah === 0 ? 1 : 0),
  };
}

export function salahUntukKelas(p: Progres, kelas: Kelas) {
  return p.salahIds.filter((id) => id.startsWith(`K${kelas}-`));
}

export function salahUntukPaket(p: Progres, paket: string) {
  return p.salahIds.filter((id) => id.startsWith(`${paket}-`));
}

export const akurasi = (benar: number, dijawab: number) => (dijawab ? Math.round((benar / dijawab) * 100) : 0);
