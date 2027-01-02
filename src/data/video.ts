import type { Bahasa } from "../types";

// Soal yang punya video pembahasan (animasi + suara). File: public/video/<id soal>-<bahasa>.mp4 dan sampulnya .jpg.
const PAKET_1 = Array.from({ length: 12 }, (_, i) => `osn-latihan-1-${String(i + 1).padStart(2, "0")}`);
const ADA_VIDEO = new Set<string>([...PAKET_1, "osn-latihan-2-04"]);
// Video lama berbentuk tegak; yang dibuat dengan scripts/question-films mendatar (16:9).
const TEGAK = new Set<string>(["osn-latihan-2-04"]);

export const punyaVideo = (soalId: string) => ADA_VIDEO.has(soalId);
export const videoTegak = (soalId: string) => TEGAK.has(soalId);
export const alamatVideo = (soalId: string, bahasa: Bahasa) => `${import.meta.env.BASE_URL}video/${soalId}-${bahasa}.mp4`;
export const sampulVideo = (soalId: string, bahasa: Bahasa) => `${import.meta.env.BASE_URL}video/${soalId}${videoTegak(soalId) ? "" : `-${bahasa}`}.jpg`;
