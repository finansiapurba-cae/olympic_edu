import type { Kelas, Mapel, MetaBank, Paket, Soal } from "../../types";
import metaJson from "./meta.json";

export const meta = metaJson as MetaBank;

// Setiap kelas dimuat terpisah agar bank soal bisa tumbuh sampai ribuan soal
// tanpa memperlambat halaman awal. Tambah soal: edit scripts/soal/kelasN.mjs lalu `npm run gen`,
// atau tambahkan objek baru langsung ke kelas-N.json dengan format yang sama.
const loaders: Record<Kelas, () => Promise<{ default: unknown }>> = {
  1: () => import("./kelas-1.json"),
  2: () => import("./kelas-2.json"),
  3: () => import("./kelas-3.json"),
  4: () => import("./kelas-4.json"),
  5: () => import("./kelas-5.json"),
  6: () => import("./kelas-6.json"),
};

// Bank soal bahasa Inggris (scripts/inggris/kelasN.mjs).
const loadersInggris: Record<Kelas, () => Promise<{ default: unknown }>> = {
  1: () => import("./inggris-1.json"),
  2: () => import("./inggris-2.json"),
  3: () => import("./inggris-3.json"),
  4: () => import("./inggris-4.json"),
  5: () => import("./inggris-5.json"),
  6: () => import("./inggris-6.json"),
};

const cache = new Map<string, Soal[]>();

export async function muatSoal(kelas: Kelas, mapel: Mapel = "mtk"): Promise<Soal[]> {
  const kunci = `${mapel}-${kelas}`;
  const ada = cache.get(kunci);
  if (ada) return ada;
  if (mapel === "zh") {
    const { mandarin } = await import("./mandarin");
    const soal = mandarin(kelas);
    cache.set(kunci, soal);
    return soal;
  }
  const mod = await (mapel === "eng" ? loadersInggris : loaders)[kelas]();
  const soal = mod.default as Soal[];
  cache.set(kunci, soal);
  return soal;
}

/** Mata pelajaran sebuah soal dari id-nya (E1-001 = bahasa Inggris). */
export const mapelDariId = (id: string): Mapel => /^C\d-/.test(id) ? "zh" : (/^E\d-/.test(id) ? "eng" : "mtk");

export const KATEGORI_OSN = "OSN/KSN";

let paketCache: Paket[] | null = null;
/** Paket soal olimpiade (soal kiriman pemilik website), dimuat saat dibutuhkan. */
export async function muatPaket(id: string): Promise<Paket | undefined> {
  if (!paketCache) paketCache = (await import("./paket.json")).default as unknown as Paket[];
  return paketCache.find((p) => p.id === id);
}
