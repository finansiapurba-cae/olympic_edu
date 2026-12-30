// The question templates are plain JavaScript, shared with scripts/generate-bank.mjs.
declare module "*/soal/lib.mjs" {
  import type { Kelas, Soal, Tingkat } from "../../types";
  export interface Templat { kategori: string; topik: [string, string, string]; tingkat: Tingkat; n: number }
  export function makeRng(seed: number): { int(lo: number, hi: number): number; shuffle<T>(items: T[]): T[] };
  export function buildKelas(kelas: Kelas, templates: Templat[], seed: number, options: { ekstra: number; hindari: Set<string> }): Soal[];
}
declare module "*/soal/latihan.mjs" {
  const more: Record<number, import("*/soal/lib.mjs").Templat[]>;
  export default more;
}
declare module "*.mjs" {
  const templates: import("*/soal/lib.mjs").Templat[];
  export default templates;
}
