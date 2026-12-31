import type { Progres, Teks3 } from "../types";
import { sisaMadu } from "./misi";
import { rumahDari } from "./rumah";

/** Questions in one trip. Every right answer lifts Bibi one world higher, so all right reaches the moon. */
export const SOAL_TERBANG = 6;

/** The worlds from the garden up to the moon, one for each number of right answers. */
export const DUNIA: Teks3[] = [
  { id: "Kebun", en: "Garden", zh: "花園" },
  { id: "Pantai", en: "Beach", zh: "海邊" },
  { id: "Kota", en: "City", zh: "城市" },
  { id: "Negeri Awan", en: "Cloud Land", zh: "雲朵國" },
  { id: "Langit Malam", en: "Night Sky", zh: "夜空" },
  { id: "Luar Angkasa", en: "Outer Space", zh: "太空" },
  { id: "Bulan", en: "The Moon", zh: "月球" },
];

export type Kekuatan = "magnet" | "perisai" | "ganda";
/** The power for the flight after the n-th right answer. */
export const kekuatanKe = (n: number): Kekuatan => (["magnet", "perisai", "ganda"] as const)[(n - 1) % 3];

export interface Kendaraan { id: string; harga: number; nama: Teks3 }
// Fixed, visible prices: no draws and no real money. They only change how Bibi looks, never how well Bibi flies.
export const KENDARAAN: Kendaraan[] = [
  { id: "naik-kertas", harga: 0, nama: { id: "Pesawat kertas", en: "Paper plane", zh: "紙飛機" } },
  { id: "naik-awan", harga: 25, nama: { id: "Awan empuk", en: "Fluffy cloud", zh: "軟綿綿的雲" } },
  { id: "naik-daun", harga: 35, nama: { id: "Daun ajaib", en: "Magic leaf", zh: "神奇葉子" } },
  { id: "naik-karpet", harga: 50, nama: { id: "Karpet terbang", en: "Flying carpet", zh: "飛天魔毯" } },
  { id: "naik-balon", harga: 70, nama: { id: "Balon udara", en: "Hot air balloon", zh: "熱氣球" } },
  { id: "naik-pesawat", harga: 90, nama: { id: "Pesawat merah", en: "Red plane", zh: "紅色飛機" } },
  { id: "naik-roket", harga: 130, nama: { id: "Roket", en: "Rocket", zh: "火箭" } },
  { id: "naik-ufo", harga: 170, nama: { id: "Piring terbang", en: "Flying saucer", zh: "飛碟" } },
  { id: "naik-naga", harga: 220, nama: { id: "Naga kecil", en: "Little dragon", zh: "小飛龍" } },
];
const GRATIS = KENDARAAN[0].id;

// Rides live in the same list as the decorations of Bibi's Home, so spent honey is
// counted once and joining two devices keeps them without a separate record.
export const punyaKendaraan = (p: Progres, id: string) => id === GRATIS || rumahDari(p).punya.includes(id);
export const kendaraanDipakai = (p: Progres) => {
  const id = rumahDari(p).naik;
  return id && punyaKendaraan(p, id) && KENDARAAN.some((k) => k.id === id) ? id : GRATIS;
};
export function pakaiKendaraan(p: Progres, id: string): Progres {
  return punyaKendaraan(p, id) && id !== kendaraanDipakai(p) ? { ...p, rumah: { ...rumahDari(p), naik: id } } : p;
}
export function beliKendaraan(p: Progres, id: string): Progres {
  const k = KENDARAAN.find((x) => x.id === id);
  const r = rumahDari(p);
  if (!k || punyaKendaraan(p, id) || sisaMadu(p) < k.harga) return p;
  return { ...p, activities: (p.activities ?? 0) + 1, rumah: { ...r, dipakai: r.dipakai + k.harga, punya: [...r.punya, id], naik: id } };
}
/** The cheapest ride the child can afford now. */
export const kendaraanBaru = (p: Progres) => KENDARAAN.find((k) => !punyaKendaraan(p, k.id) && k.harga <= sisaMadu(p));

// ---------- One stretch of flying ----------

export type JenisBenda = "nektar" | "emas" | "badai";
export interface Benda {
  jenis: JenisBenda;
  /** seconds after take-off when it reaches Bibi */
  t: number;
  /** height in percent, 0 is the top */
  y: number;
  /** a storm that moves up and down by this many percent */
  ayun?: number;
}
export const NILAI_BENDA: Record<Exclude<JenisBenda, "badai">, number> = { nektar: 1, emas: 5 };
/** Points for each right answer, more than a careful child collects in one stretch. */
export const NILAI_JAWABAN = 30;

/** Storms always leave this much room, in percent, to the trail of nectar. */
export const JARAK_AMAN = 30;
export const lamaTerbang = (bagian: number) => (bagian === 0 ? 9 : 11);
/** Part of the screen width Bibi crosses in a second. */
export const lajuTerbang = (bagian: number, lebar: boolean) => (lebar ? 0.3 : 0.38) + bagian * 0.022;

const TEPI: [number, number] = [14, 82];

/** A trail of nectar with storms beside it. Later stretches have more storms, and some of them move. */
export function rencanaTerbang(bagian: number, acak: () => number = Math.random): Benda[] {
  const lama = lamaTerbang(bagian), hasil: Benda[] = [];
  const antara = (a: number, b: number) => a + acak() * (b - a);
  let y = 50;
  for (let t = 1.9; t < lama - 1.2; t += 1.25) {
    const arah = y > 62 ? -1 : y < 34 ? 1 : acak() < 0.5 ? -1 : 1;
    const ke = Math.min(TEPI[1], Math.max(TEPI[0], y + arah * antara(12, 34)));
    for (let i = 0; i < 4; i++) {
      const s = i / 4;
      hasil.push({ jenis: "nektar", t: t + i * 0.22, y: y + (ke - y) * (s * s * (3 - 2 * s)) });
    }
    if (acak() < 0.4 + bagian * 0.1) {
      const bawah = Math.max(y, ke), atas = Math.min(y, ke);
      const ayun = bagian >= 2 && acak() < 0.45 ? 7 : 0;
      const jarak = JARAK_AMAN + ayun;
      const tempat = [atas - jarak, bawah + jarak].filter((n) => n >= 4 && n <= 94);
      if (tempat.length === 2 && acak() >= bagian * 0.12) tempat.splice(acak() < 0.5 ? 0 : 1, 1);
      for (const n of tempat) hasil.push({ jenis: "badai", t: t + 0.33, y: n, ...(ayun ? { ayun } : {}) });
      // A golden flower waits right behind a storm: worth a detour for the brave.
      if (tempat.length && acak() < 0.55) hasil.push({ jenis: "emas", t: t + 0.95, y: tempat[0] < y ? Math.max(9, tempat[0]) : Math.min(88, tempat[0]) });
    }
    y = ke;
  }
  return hasil;
}
