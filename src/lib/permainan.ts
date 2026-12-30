import { BATAS_MADU_HARIAN, MADU_GAME, MADU_SATU_BINTANG, type NamaGame } from "../config/games";
import type { CatatanGame, Huruf, Kelas, Mapel, Progres, Soal, Teks3, Tingkat } from "../types";
import { DAFTAR_BADGE, type Badge } from "./badge";
import { catatHari, tanggalLokal, ubahJalur } from "./jalur";
import { AWALAN } from "./mapel";
import { catatMisi, sisaMadu, tambahMadu, type Tugas } from "./misi";
import { POIN, simpanSesi } from "./progres";
import { HIASAN, rumahDari } from "./rumah";

/** One finished game. `id` makes the saved session unique, so two devices never count it twice. */
export interface Permainan {
  id: string;
  game: NamaGame;
  /** which record this belongs to: a topic, an English mission or a grade */
  kunci: string;
  kelas: Kelas;
  mapel: Mapel;
  benar: number;
  dijawab: number;
  /** stars for this game, 0 to 3 */
  bintang: number;
  /** result compared with the child's best; defaults to `benar` */
  nilai?: number;
  menang?: boolean;
  level?: number;
  durasiDetik: number;
  /** honey before the daily limits; defaults to the amounts in src/config/games.ts */
  madu?: number;
  /** items to leave out next time */
  terakhir?: string[];
  tugas?: Tugas;
}

export interface HasilPermainan {
  madu: number;
  /** a daily limit made the reward smaller */
  penuh: boolean;
  sebelum: number;
  sesudah: number;
  terbaik: number;
  /** better than every earlier try; false the first time */
  rekor: boolean;
  bintang: number;
  bintangTerbaik: number;
}

export const kunciGame = (game: NamaGame, kunci: string) => `${game}:${kunci}`;
export const idGame = () => "main-" + (globalThis.crypto?.randomUUID?.() ?? Date.now() + "-" + Math.random().toString(36).slice(2));

const KOSONG: CatatanGame = { main: 0, bintang: 0, terbaik: 0 };
export const catatanGame = (p: Progres, game: NamaGame, kunci: string): CatatanGame => p.permainan?.[kunciGame(game, kunci)] ?? KOSONG;
/** Every record of one game whose key starts with `awal`. */
export const semuaCatatan = (p: Progres, game: NamaGame, awal = ""): CatatanGame[] =>
  Object.entries(p.permainan ?? {}).filter(([k]) => k.startsWith(kunciGame(game, awal))).map(([, v]) => v);

/** All right: three stars. At least 60 percent: two. Finished: one. */
export const bintangDari = (benar: number, dijawab: number) => (benar >= dijawab ? 3 : benar / dijawab >= 0.6 ? 2 : 1);

export function maduHariIni(p: Progres, hari = tanggalLokal()): Partial<Record<NamaGame, number>> {
  return p.permainanHari?.hari === hari ? p.permainanHari.madu : {};
}
const jumlah = (madu: Partial<Record<NamaGame, number>>) => Object.values(madu).reduce((n, x) => n + x, 0);

/** Honey a game may still pay today. */
export function sisaBatas(p: Progres, game: NamaGame, hari = tanggalLokal()) {
  const madu = maduHariIni(p, hari);
  return Math.max(0, Math.min(MADU_GAME[game].batas - (madu[game] ?? 0), BATAS_MADU_HARIAN - jumlah(madu)));
}

/** Pays honey, keeps the day streak and best result, and saves the game as one session. */
export function selesaiGame(p: Progres, g: Permainan, hari = tanggalLokal()): { progres: Progres; hasil: HasilPermainan } {
  const lama = catatanGame(p, g.game, g.kunci);
  const nilai = g.nilai ?? g.benar;
  const { main, menang = 0 } = MADU_GAME[g.game];
  const ingin = g.madu ?? (g.bintang >= 2 ? main : MADU_SATU_BINTANG) + (g.menang ? menang : 0);
  const madu = Math.min(ingin, sisaBatas(p, g.game, hari));
  const baru: CatatanGame = {
    ...lama,
    main: lama.main + 1,
    bintang: Math.max(lama.bintang, g.bintang),
    terbaik: Math.max(lama.terbaik, nilai),
    benar: (lama.benar ?? 0) + g.benar,
    ...(g.menang === undefined ? {} : { menang: (lama.menang ?? 0) + Number(g.menang) }),
    ...(g.level === undefined ? {} : { level: Math.max(lama.level ?? 0, g.level) }),
    ...(g.terakhir ? { terakhir: g.terakhir } : {}),
  };
  const hariIni = maduHariIni(p, hari);
  let n: Progres = {
    ...p,
    activities: (p.activities ?? 0) + 1,
    permainan: { ...p.permainan, [kunciGame(g.game, g.kunci)]: baru },
    permainanHari: { hari, madu: { ...hariIni, [g.game]: (hariIni[g.game] ?? 0) + madu } },
  };
  n = simpanSesi(tambahMadu(ubahJalur(n, catatHari), madu), {
    id: g.id,
    tanggal: new Date().toISOString(),
    kelas: g.kelas,
    ...(g.mapel === "mtk" ? {} : { mapel: g.mapel }),
    tingkat: "campuran",
    mode: "main",
    dijawab: g.dijawab,
    benar: g.benar,
    salah: g.dijawab - g.benar,
    dilewati: 0,
    skor: madu,
    durasiDetik: Math.max(0, Math.round(g.durasiDetik)),
  });
  if (g.tugas) n = catatMisi(n, g.tugas, hari);
  return {
    progres: n,
    hasil: {
      madu, penuh: madu < ingin, sebelum: sisaMadu(p), sesudah: sisaMadu(n),
      terbaik: baru.terbaik, rekor: lama.main > 0 && nilai > lama.terbaik,
      bintang: g.bintang, bintangTerbaik: baru.bintang,
    },
  };
}

/** An answer in a game without a bank question. A miss is counted, but never ends the run of right answers. */
export function catatLain(p: Progres, kelas: Kelas, mapel: Mapel, tingkat: Tingkat, benar: boolean): Progres {
  const k = AWALAN[mapel] + kelas;
  const h = p.perKelas[k] ?? { dijawab: 0, benar: 0 };
  const s = p.perTingkat[tingkat];
  const ya = Number(benar);
  const streak = p.streak + ya;
  return {
    ...p,
    totalDijawab: p.totalDijawab + 1,
    totalBenar: p.totalBenar + ya,
    totalSalah: p.totalSalah + 1 - ya,
    skor: p.skor + ya * POIN[tingkat],
    streak,
    streakTerbaik: Math.max(p.streakTerbaik, streak),
    kelasDicoba: p.kelasDicoba.includes(kelas) ? p.kelasDicoba : [...p.kelasDicoba, kelas],
    perKelas: { ...p.perKelas, [k]: { dijawab: h.dijawab + 1, benar: h.benar + ya } },
    perTingkat: { ...p.perTingkat, [tingkat]: { dijawab: s.dijawab + 1, benar: s.benar + ya } },
  };
}

/** Badges the child holds or has just reached that were not there when the game began. */
export const badgeSejak = (awal: Progres["badge"], p: Progres): Badge[] =>
  DAFTAR_BADGE.filter((b) => !awal[b.id] && (p.badge[b.id] || b.tercapai(p)));

/** The cheapest decoration the child can afford now, for the link to Rumah Bibi. */
export function hiasanBaru(p: Progres) {
  const punya = rumahDari(p).punya;
  const madu = sisaMadu(p);
  return HIASAN.find((h) => !punya.includes(h.id) && h.harga <= madu);
}

// ---------- Shuffled answer options ----------

const HURUF: Huruf[] = ["A", "B", "C", "D"];
export interface SoalAcak {
  soal: Soal;
  /** letter on screen -> letter in the bank */
  asal: Record<Huruf, Huruf>;
}

/** Random numbers that are always the same for the same text. */
export function angkaDari(benih: string) {
  let n = [...benih].reduce((x, c) => (Math.imul(x, 31) + c.charCodeAt(0)) >>> 0, 2166136261);
  return () => {
    n = (n + 0x6d2b79f5) >>> 0;
    let x = Math.imul(n ^ (n >>> 15), 1 | n);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** The same question with its options in another order. Letters named in the explanation follow along. */
export function acakPilihan(soal: Soal, acak: () => number = Math.random): SoalAcak {
  const urutan = [...HURUF];
  for (let i = urutan.length - 1; i > 0; i--) {
    const j = Math.floor(acak() * (i + 1));
    [urutan[i], urutan[j]] = [urutan[j], urutan[i]];
  }
  const asal = Object.fromEntries(HURUF.map((h, i) => [h, urutan[i]])) as Record<Huruf, Huruf>;
  const layar = Object.fromEntries(HURUF.map((h, i) => [urutan[i], h])) as Record<Huruf, Huruf>;
  const teks = Object.fromEntries(Object.entries(soal.teks).map(([b, x]) => [b, {
    ...x,
    pilihan: Object.fromEntries(HURUF.map((h) => [h, x.pilihan[asal[h]]])),
    pembahasan: x.pembahasan.map((l) => l.replace(/((?:pilihan|option|選項) ?)([A-D])(?=[)）])/g, (_, a: string, h: Huruf) => a + layar[h])),
  }])) as Soal["teks"];
  return { soal: { ...soal, kunci: layar[soal.kunci], teks }, asal };
}
export const hurufLayar = (s: SoalAcak, h?: Huruf) => (h ? HURUF.find((x) => s.asal[x] === h) : undefined);

export const NAMA_GAME: Record<NamaGame, Teks3> = {
  race: { id: "Lomba vs Bibi", en: "Race Bibi", zh: "挑戰 Bibi" },
  find: { id: "Cari kesalahan Bibi", en: "Find Bibi’s Mistake", zh: "找出 Bibi 的錯誤" },
  try: { id: "Tantangan singkat", en: "Quick challenge", zh: "小挑戰" },
  english: { id: "Permainan bahasa Inggris", en: "English games", zh: "英語遊戲" },
  grow: { id: "Kebun Hanzi", en: "Character Garden", zh: "漢字花園" },
  lab: { id: "Lab Bibi", en: "Bibi’s Lab", zh: "Bibi 的實驗室" },
};
