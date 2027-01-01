import type { Kelas, Mapel, MetaBank, Paket, Soal, Tingkat } from "../../types";
import { papers } from "./timo";
import metaJson from "./meta.json";
import { englishTrails } from "./englishTrails";
import { mathTrails } from "./mathTrails";
import { AWALAN, isSains } from "../../lib/mapel";
import moreCounts from "./more.json";

export const meta = structuredClone(metaJson) as MetaBank;
const international = meta.paket.findIndex(p => p.kategori === "internasional");
meta.paket.splice(international < 0 ? meta.paket.length : international, 0, ...papers);
const extra=new Map<string,Soal[]>();
for(const grade of [1,2,3,4,5,6] as const) {
  for(const subject of ["mtk","eng"] as const) {
    const bank=subject==="mtk"?mathTrails(grade):englishTrails(grade);
    const m=(subject==="mtk"?meta.kelas:meta.inggris)[grade];
    extra.set(subject+"-"+grade,bank);
    for(const {tingkat,kategori,topik} of bank) {
      m.total++;
      m.tingkat[tingkat]=(m.tingkat[tingkat]??0)+1;
      m.kategori[kategori]=(m.kategori[kategori]??0)+1;
      const row=m.topik.find(x=>x.nama.id===topik.id);
      if(row) row.jumlah++;
      else m.topik.push({nama:topik,jumlah:1});
    }
  }
}

// How many extra questions more.ts makes, so totals are known before a grade is loaded.
for(const [grade,topics] of Object.entries(moreCounts as Record<string,Record<string,{tingkat:Partial<Record<Tingkat,number>>;kategori:Record<string,number>}>>)) {
  const m=meta.kelas[grade];
  for(const [name,{tingkat,kategori}] of Object.entries(topics)) {
    let n=0;
    for(const [k,v] of Object.entries(tingkat)) {m.tingkat[k as Tingkat]=(m.tingkat[k as Tingkat]??0)+v;n+=v;}
    for(const [k,v] of Object.entries(kategori)) m.kategori[k]=(m.kategori[k]??0)+v;
    m.total+=n;
    const row=m.topik.find(x=>x.nama.id===name);
    if(row) row.jumlah+=n;
  }
}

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
  if (isSains(mapel)) {
    const { science } = await import("./science");
    const soal = science(mapel, kelas);
    cache.set(kunci, soal);
    return soal;
  }
  const mod = await (mapel === "eng" ? loadersInggris : loaders)[kelas]();
  const soal = [...(mod.default as Soal[]),...(extra.get(kunci)??[])];
  if (mapel === "mtk") soal.push(...await (await import("./more")).morePractice(kelas, soal));
  cache.set(kunci, soal);
  return soal;
}

/** Mata pelajaran sebuah soal dari id-nya (E1-001 = bahasa Inggris, B1-001 = biologi). */
export const mapelDariId = (id: string): Mapel =>
  (Object.keys(AWALAN) as Mapel[]).find((m) => AWALAN[m] && new RegExp(`^${AWALAN[m]}\\d-`).test(id)) ?? "mtk";

export const KATEGORI_OSN = "OSN/KSN";

let paketCache: Paket[] | null = null;
/** Paket soal olimpiade (soal kiriman pemilik website), dimuat saat dibutuhkan. */
export async function muatSemuaPaket(): Promise<Paket[]> {
  if (!paketCache) {
    const [original, timo] = await Promise.all([import("./paket.json"), import("./timo.json")]);
    const items = timo.default as unknown as Record<string, Soal[]>;
    paketCache = [
      ...original.default as unknown as Paket[],
      ...papers.map(p => ({ ...p, soal: items[p.id] })),
    ];
  }
  return paketCache;
}

export async function muatPaket(id: string): Promise<Paket | undefined> {
  return (await muatSemuaPaket()).find(p => p.id === id);
}
