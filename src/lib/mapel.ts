import type { Mapel, Sains } from "../types";

/** Prefix of question ids, map ids and per-grade totals. Saved progress depends on these letters. */
export const AWALAN: Record<Mapel, string> = { mtk: "", eng: "E", zh: "C", bio: "B", kim: "H", fis: "P" };
export const SAINS: Sains[] = ["bio", "kim", "fis"];
export const isSains = (m?: Mapel): m is Sains => m === "bio" || m === "kim" || m === "fis";
/** Four tabs: the three sciences share one. */
export type Rumpun = "mtk" | "eng" | "zh" | "sains";
export const RUMPUN: Rumpun[] = ["mtk", "eng", "zh", "sains"];
export const rumpunDari = (m: Mapel): Rumpun => isSains(m) ? "sains" : m;
export const mapelRumpun = (r: Rumpun): Mapel[] => r === "sains" ? SAINS : [r];
