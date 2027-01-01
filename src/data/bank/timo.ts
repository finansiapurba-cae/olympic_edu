import type { MetaPaket } from "../../types";

// Keep source pagination independent of the student's session, position and language.
type Paper = MetaPaket & { pages: [number, string][]; example: number };
export const papers: Paper[] = [
  {
    id: "timo-2018-p1", kategori: "internasional", kelas: [1], total: 25,
    judul: { id: "TIMO 2018", en: "TIMO 2018", zh: "TIMO 2018" },
    deskripsi: { id: "Thailand International Mathematical Olympiad · Kelas 1", en: "Thailand International Mathematical Olympiad · Primary 1", zh: "泰國國際數學奧林匹亞 · 一年級" },
    pages: [[10, "1"], [18, "2"], [25, "3"]], example: 4,
  },
  {
    id: "timo-final-2020-21-p1", kategori: "internasional", kelas: [1], total: 30,
    judul: { id: "TIMO 2020–2021 · Babak Final", en: "TIMO 2020–2021 · Final Round", zh: "TIMO 2020–2021 · 決賽" },
    deskripsi: { id: "Thailand International Mathematical Olympiad · Kelas 1", en: "Thailand International Mathematical Olympiad · Primary 1", zh: "泰國國際數學奧林匹亞 · 一年級" },
    pages: [[9, "2"], [18, "3"], [19, "3–4"], [22, "4"], [23, "4–5"], [30, "5"]], example: 3,
  },
  {
    id: "timo-heat-2021-22-g2", kategori: "internasional", kelas: [2], total: 25,
    judul: { id: "TIMO 2021–2022 · Babak Penyisihan", en: "TIMO 2021–2022 · Heat Round", zh: "TIMO 2021–2022 · 初賽" },
    deskripsi: { id: "Thailand International Mathematical Olympiad · Kelas 2", en: "Thailand International Mathematical Olympiad · Grade 2", zh: "泰國國際數學奧林匹亞 · 二年級" },
    pages: [[8, "2"], [16, "3"], [20, "4"], [25, "5"]], example: 3,
  },
];

export function timoPaper(id?: string) {
  return papers.find(p => p.id === id);
}
