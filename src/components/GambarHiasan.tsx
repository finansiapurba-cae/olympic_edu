import type { ReactNode } from "react";

// Gambar hiasan Rumah Bibi, dibuat sendiri. Semua memakai kotak 80×80.
const kelopak = Array.from({ length: 10 }, (_, i) => <ellipse key={i} cx="40" cy="12" rx="6" ry="10" fill="#ffc32b" transform={`rotate(${i * 36} 40 26)`} />);

const GAMBAR: Record<string, ReactNode> = {
  matahari: <>
    <path d="M40 34v42" stroke="#2f9e5a" strokeWidth="5" strokeLinecap="round" />
    <path d="M40 62q-20 2-22-14 18-2 22 14m0-6q2-16 20-14 0 16-20 14" fill="#54c072" />
    {kelopak}<circle cx="40" cy="26" r="11" fill="#8a4b22" /><path d="M36 24v2m8-2v2m-7 4q3 3 6 0" stroke="#fff3d6" strokeWidth="2" strokeLinecap="round" fill="none" />
  </>,
  jamur: <>
    <path d="M26 40h28l4 30q0 6-6 6H28q-6 0-6-6Z" fill="#fff3dd" />
    <path d="M6 42Q8 8 40 8t34 34q0 5-6 5H12q-6 0-6-5" fill="#f0545f" />
    <circle cx="26" cy="26" r="6" fill="#fff" /><circle cx="46" cy="19" r="5" fill="#fff" /><circle cx="60" cy="34" r="5" fill="#fff" /><circle cx="40" cy="38" r="4" fill="#fff" />
    <path d="M33 76V62q0-7 7-7t7 7v14Z" fill="#a4622f" /><circle cx="44" cy="67" r="1.6" fill="#ffd45c" />
  </>,
  lampion: <>
    <path d="M40 2v12M40 60v8" stroke="#b9872e" strokeWidth="3" />
    <ellipse cx="40" cy="37" rx="27" ry="22" fill="#ea3f4f" /><ellipse cx="40" cy="37" rx="15" ry="22" fill="#ff6a5f" /><ellipse cx="40" cy="37" rx="5" ry="22" fill="#ff8e74" />
    <rect x="28" y="12" width="24" height="6" rx="3" fill="#ffca45" /><rect x="28" y="56" width="24" height="6" rx="3" fill="#ffca45" />
    <path d="M34 66v12m6-12v13m6-13v12" stroke="#ea3f4f" strokeWidth="2.5" strokeLinecap="round" />
  </>,
  buku: <>
    <rect x="10" y="58" width="60" height="16" rx="4" fill="#3b82f6" /><rect x="16" y="62" width="50" height="8" rx="2" fill="#fff" />
    <rect x="16" y="42" width="54" height="16" rx="4" fill="#f59e2d" /><rect x="22" y="46" width="44" height="8" rx="2" fill="#fff" />
    <rect x="10" y="26" width="52" height="16" rx="4" fill="#22a06b" /><rect x="14" y="30" width="42" height="8" rx="2" fill="#fff" />
    <path d="M36 25q-13-1-9-13 5-2 9 2 5-4 9-2 4 12-9 13" fill="#e9434f" /><path d="M36 14q0-6 5-8" stroke="#5b3a1d" strokeWidth="2.5" fill="none" strokeLinecap="round" />
  </>,
  kolam: <>
    <ellipse cx="40" cy="56" rx="38" ry="19" fill="#c9a878" /><ellipse cx="40" cy="54" rx="33" ry="15" fill="#4fb6f2" /><ellipse cx="33" cy="50" rx="17" ry="5" fill="#9adcff" />
    <path d="M52 60a9 5 0 1 1 9-5l-9 0Z" fill="#48b56a" /><path d="M51 52q-6-4-3-9 3 1 3 4 1-6 5-6 3 5-2 11Z" fill="#ff8fb4" />
    <path d="M18 57q7-6 13 0-6 6-13 0l-5 4v-8Z" fill="#ff8b3d" /><circle cx="27" cy="56" r="1.3" fill="#4a2410" />
  </>,
  kupu: <>
    <path d="M38 40Q14 8 6 24q-4 18 30 20-24 4-20 18 8 12 22-14Z" fill="#a45cf5" /><path d="M42 40Q66 8 74 24q4 18-30 20 24 4 20 18-8 12-22-14Z" fill="#7d4be8" />
    <circle cx="18" cy="29" r="5" fill="#ffd2f2" /><circle cx="62" cy="29" r="5" fill="#ffd2f2" /><circle cx="24" cy="58" r="3.5" fill="#ffd45c" /><circle cx="56" cy="58" r="3.5" fill="#ffd45c" />
    <rect x="37" y="30" width="6" height="32" rx="3" fill="#43285f" /><path d="M39 31q-3-10-9-12m11 12q3-10 9-12" stroke="#43285f" strokeWidth="2.5" fill="none" strokeLinecap="round" />
  </>,
  bendera: <>
    <path d="M2 22q38 26 76 0" stroke="#7a5230" strokeWidth="2.5" fill="none" />
    <path d="M7 25l13 6-9 13Z" fill="#ef4760" /><path d="M23 32l14 3-8 15Z" fill="#ffbf2e" /><path d="M42 35l14-3-6 16Z" fill="#2fb573" /><path d="M59 31l13-6-3 17Z" fill="#3f87f5" />
  </>,
  layang: <>
    <path d="M42 48q-10 10 0 16t-4 14" stroke="#64748b" strokeWidth="2.5" fill="none" />
    <path d="M42 2l24 22-24 26L20 24Z" fill="#ffc42e" /><path d="M42 2l24 22H42Z" fill="#ff6b57" /><path d="M42 24v26L20 24Z" fill="#35a9f0" /><path d="M42 2v48M20 24h46" stroke="#fff" strokeWidth="2" />
    <path d="M36 60l-8-4v8Zm2 0 8-4v8Z" fill="#ff6b57" />
  </>,
  teropong: <>
    <path d="M40 46 24 76m16-30 16 30M40 46v28" stroke="#8a5a33" strokeWidth="5" strokeLinecap="round" />
    <g transform="rotate(-28 40 36)"><rect x="8" y="26" width="50" height="20" rx="6" fill="#4b5fd6" /><rect x="54" y="22" width="16" height="28" rx="6" fill="#ffc638" /><rect x="2" y="30" width="10" height="12" rx="3" fill="#2f3d9c" /><path d="M20 26v20" stroke="#ffc638" strokeWidth="4" /></g>
    <circle cx="40" cy="46" r="5" fill="#2f3d9c" />
  </>,
  kincir: <>
    <path d="M30 32h20l7 46H23Z" fill="#ffe9c7" /><path d="M27 34q13-22 26 0Z" fill="#e2574c" /><rect x="35" y="60" width="10" height="18" rx="5" fill="#a4622f" /><circle cx="40" cy="50" r="4" fill="#7cc7f2" />
    <g className="putar"><path d="M40 32 36 4h9Zm0 0 28-4v9Zm0 0 4 28h-9Zm0 0-28 4v-9Z" fill="#4f9cf0" stroke="#fff" strokeWidth="1.5" /><circle cx="40" cy="32" r="4" fill="#ffc638" /></g>
  </>,
  pelangi: <>
    {["#f25c5c", "#ff9d3b", "#ffd53d", "#4fc177", "#4aa3f5", "#9168ee"].map((w, i) => <path key={w} d={`M${6 + i * 4.5} 60a${34 - i * 4.5} ${34 - i * 4.5} 0 0 1 ${68 - i * 9} 0`} stroke={w} strokeWidth="4.8" fill="none" />)}
    <path d="M2 66q0-8 9-8 4-8 12-4 9-1 9 8 0 6-7 6H9q-7 0-7-2m46 0q0-9 9-8 4-7 11-3 10 0 10 8 0 5-7 5H54q-6 0-6-2" fill="#fff" stroke="#dcecf8" strokeWidth="1.5" />
  </>,
  roket: <>
    <path d="M28 60q12 26 24 0Z" fill="#ff9a2e" /><path d="M34 60q6 16 12 0Z" fill="#ffe16b" />
    <path d="M26 42 12 58v8l16-6m26-18 14 16v8l-16-6" fill="#ef4a5b" /><path d="M40 2q18 18 14 58H26Q22 20 40 2" fill="#f3f7fc" /><path d="M40 2q9 8 12 20H28Q31 10 40 2" fill="#ef4a5b" />
    <circle cx="40" cy="34" r="8" fill="#4aa3f5" stroke="#34508a" strokeWidth="3" /><path d="M34 50h12" stroke="#c3d2e6" strokeWidth="3" strokeLinecap="round" />
  </>,
};

export default function GambarHiasan({ id }: { id: string }) {
  return <svg viewBox="0 0 80 80" aria-hidden="true">{GAMBAR[id]}</svg>;
}
