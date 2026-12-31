import { memo, type ReactNode } from "react";
import type { JenisBenda } from "../lib/terbang";
import GambarHiasan from "./GambarHiasan";
import Lebah from "./Lebah";

// Gambar Bibi Terbang, dibuat sendiri. Kendaraan memakai kotak 120×120.
type Gambar = { belakang?: ReactNode; depan?: ReactNode; /** letak Bibi: kiri, atas dan lebar, dalam persen */ bibi?: [number, number, number] };
const KENDARAAN: Record<string, Gambar> = {
  "naik-kertas": { depan: <>
    <path d="M4 74 116 62 60 112 48 90Z" fill="#fdfefe" stroke="#1552bd" strokeWidth="3" strokeLinejoin="round" />
    <path d="M48 90 116 62 60 112Z" fill="#9ccfff" stroke="#1552bd" strokeWidth="3" strokeLinejoin="round" /><path d="M4 74 116 62 48 90Z" fill="#fff" stroke="#1552bd" strokeWidth="3" strokeLinejoin="round" />
  </> },
  "naik-awan": { depan: <>
    <path d="M22 108q-18 0-18-15 0-13 14-15 4-14 20-12 9-9 22-4 10-6 20 2 16-2 19 12 17 1 17 16t-18 16Z" fill="#fff" stroke="#b9d6f2" strokeWidth="3" />
    <path d="M24 99q14 7 28 0m18 2q10 5 20-1" stroke="#cfe3f7" strokeWidth="4" strokeLinecap="round" fill="none" />
    <circle cx="44" cy="86" r="3" fill="#33547d" /><circle cx="70" cy="86" r="3" fill="#33547d" /><path d="M52 90q5 5 10 0" stroke="#33547d" strokeWidth="3" strokeLinecap="round" fill="none" /><circle cx="36" cy="92" r="4" fill="#ffc2d1" /><circle cx="78" cy="92" r="4" fill="#ffc2d1" />
  </> },
  "naik-daun": { depan: <>
    <path d="M2 84Q30 58 72 70t46-6q-10 44-56 44Q18 108 2 84Z" fill="#4fbf6d" stroke="#24804a" strokeWidth="3" strokeLinejoin="round" />
    <path d="M6 85q50 6 108-18M34 86l-8-12m26 11-6-15m26 10-5-11M36 86l4 14m16-16 7 16m12-21 9 11" stroke="#c9f2c4" strokeWidth="3" strokeLinecap="round" fill="none" />
  </> },
  "naik-karpet": { depan: <>
    <path d="M8 78q26-16 52 0t52-4v24q-26 14-52-1T8 101Z" fill="#c62f62" stroke="#7c1740" strokeWidth="3" strokeLinejoin="round" />
    <path d="M18 81q22-10 42 3t42-2v10q-20 9-42-3t-42 2Z" fill="#ffc94a" /><path d="M34 85l6-5 6 6-6 6Zm20 3 6-4 6 5-6 6Zm20 1 6-5 6 4-6 6Z" fill="#7a3fd0" />
    <path d="M8 80l-6 3m6 5-6 3m6 5-6 3M112 78l6-3m-6 11 6-3m-6 11 6-3" stroke="#ffc94a" strokeWidth="3" strokeLinecap="round" />
  </> },
  "naik-balon": { bibi: [28, 53, 40], belakang: <>
    <path d="M60 2q34 0 34 32 0 20-22 36H48Q26 54 26 34 26 2 60 2" fill="#ef4f63" /><path d="M60 2q-18 4-18 32 0 22 11 36h14q11-14 11-36 0-28-18-32" fill="#ffd25a" /><path d="M60 2q-7 8-7 32t4 36h6q4-12 4-36T60 2" fill="#ef4f63" />
    <path d="M48 70 42 92m30-22 6 22" stroke="#8a5a33" strokeWidth="2.5" />
  </>, depan: <><path d="M38 90h44l-5 26q-1 3-5 3H48q-4 0-5-3Z" fill="#c98a4b" stroke="#7d4a1f" strokeWidth="2.5" /><path d="M39 97h42M41 105h38M52 91v27m16-27v27" stroke="#8f5a2a" strokeWidth="2" /></> },
  "naik-pesawat": { bibi: [22, 4, 60], depan: <>
    <path d="M6 58q-2-4 3-4h10l14 18H14Z" fill="#b71f3a" /><path d="M10 74h84q18 2 18 14t-18 15H46Q18 100 10 74Z" fill="#e8364f" stroke="#8d1530" strokeWidth="3" strokeLinejoin="round" />
    <path d="M40 90h46q-6 18-24 18H38Z" fill="#ffd25a" stroke="#b57410" strokeWidth="2.5" strokeLinejoin="round" /><circle cx="28" cy="84" r="5" fill="#fff" /><path d="M96 78q9 3 9 10" stroke="#ff9aa8" strokeWidth="3" strokeLinecap="round" fill="none" />
    <ellipse className="baling" cx="114" cy="88" rx="3.5" ry="20" fill="#7a8aa0" /><circle cx="113" cy="88" r="5" fill="#33476a" />
  </> },
  "naik-roket": { bibi: [20, 0, 60], belakang: <path className="api" d="M24 88Q-6 78 2 90q-8 10 22 6Z" fill="#ff9a2e" />, depan: <>
    <path d="M26 72 12 58v24Zm0 30-14 14V92Z" fill="#ef4a5b" stroke="#96203a" strokeWidth="2.5" strokeLinejoin="round" /><path d="M20 74h56q30 2 42 14-12 14-42 16H20q-6-15 0-30" fill="#f4f8fd" stroke="#6b83a6" strokeWidth="3" strokeLinejoin="round" />
    <path d="M84 75q22 4 34 13-12 11-34 15 7-14 0-28" fill="#ef4a5b" /><circle cx="66" cy="89" r="7.5" fill="#6cc0fa" stroke="#34508a" strokeWidth="3" /><circle cx="42" cy="89" r="5" fill="#ffd25a" />
  </> },
  "naik-ufo": { bibi: [26, 12, 48], depan: <>
    <path d="M26 76Q26 8 60 8t34 68Z" fill="#bfeaff" opacity=".45" stroke="#6bb9e4" strokeWidth="2.5" /><path d="M38 34q5-14 14-17" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" />
    <ellipse cx="60" cy="86" rx="57" ry="19" fill="#7a5be0" stroke="#43298f" strokeWidth="3" /><ellipse cx="60" cy="79" rx="38" ry="10" fill="#b49bff" />
    {[14, 37, 60, 83, 106].map((x, i) => <circle key={x} className="lampu" cx={x} cy={[89, 96, 98, 96, 89][i]} r="4" fill={i % 2 ? "#7ef0c0" : "#ffe066"} />)}
  </> },
  "naik-naga": { bibi: [16, 0, 56], belakang: <path className="kepak" d="M44 80Q24 30 4 42q10 6 6 16 12-2 12 10 10-2 22 12Z" fill="#ff9d4d" stroke="#b85a17" strokeWidth="2.5" strokeLinejoin="round" />, depan: <>
    <path d="M20 84Q2 84 2 68q10 8 22 4 20-4 40 0 14 4 20-8 2-18 18-18 16 2 16 14 0 9-12 9-7 0-8 8-2 28-38 29-24 1-40-22" fill="#38b48a" stroke="#1a7053" strokeWidth="3" strokeLinejoin="round" />
    <path d="M34 90q22 14 46-6-6 20-28 20-12 0-18-14" fill="#c9f5d0" /><circle cx="101" cy="55" r="3.2" fill="#123b30" /><path d="M94 46l-4-10 10 7m2-1 2-9 6 10" fill="#ffd25a" stroke="#b57410" strokeWidth="2" strokeLinejoin="round" /><path d="M106 63q5 2 8-1" stroke="#1a7053" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    <path d="M40 104v8m22-7v8" stroke="#1a7053" strokeWidth="6" strokeLinecap="round" />
  </> },
};

/** Bibi di kendaraannya. Ukurannya mengikuti wadah. */
export function BibiNaik({ naik, className = "" }: { naik: string; className?: string }) {
  const { belakang, depan, bibi = [19, 0, 62] } = KENDARAAN[naik] ?? KENDARAAN["naik-kertas"];
  return <span className={"bibi-naik " + className} aria-hidden="true">
    {belakang && <svg viewBox="0 0 120 120">{belakang}</svg>}
    <span className="penumpang" style={{ left: bibi[0] + "%", top: bibi[1] + "%", width: bibi[2] + "%" }}><Lebah /></span>
    {depan && <svg viewBox="0 0 120 120">{depan}</svg>}
  </span>;
}

export function GambarBenda({ jenis, angkasa }: { jenis: JenisBenda; angkasa: boolean }) {
  if (jenis === "badai") return angkasa ? <svg viewBox="0 0 100 100">
    <path d="M52 34 96 4 78 40 98 38 72 62Z" fill="#ff9a3d" /><path d="M58 38 84 16 72 46Z" fill="#ffe08a" />
    <circle cx="44" cy="60" r="33" fill="#8d7ba8" stroke="#51436d" strokeWidth="4" /><circle cx="26" cy="48" r="6" fill="#6f5f8b" /><circle cx="62" cy="78" r="7" fill="#6f5f8b" /><circle cx="54" cy="40" r="4" fill="#6f5f8b" />
    <path d="M28 56l11 5m22-5-11 5" stroke="#2c2140" strokeWidth="4" strokeLinecap="round" /><circle cx="36" cy="66" r="4" fill="#2c2140" /><circle cx="53" cy="66" r="4" fill="#2c2140" /><path d="M37 80q8-7 15 0" stroke="#2c2140" strokeWidth="4" strokeLinecap="round" fill="none" />
  </svg> : <svg viewBox="0 0 100 100">
    <path d="M52 62 36 84h12l-6 14 22-22H52l8-14Z" fill="#ffd23d" stroke="#c98a05" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M22 70Q4 68 4 52q0-14 15-16 4-20 26-18 12-12 28-2 14 0 15 16 10 4 9 18-1 18-20 20Z" fill="#66789a" stroke="#3a4a6b" strokeWidth="4" strokeLinejoin="round" />
    <path d="M30 38l12 5m28-5-12 5" stroke="#1c2740" strokeWidth="4" strokeLinecap="round" /><circle cx="38" cy="49" r="4.5" fill="#1c2740" /><circle cx="62" cy="49" r="4.5" fill="#1c2740" /><path d="M42 63q8-8 16 0" stroke="#1c2740" strokeWidth="4" strokeLinecap="round" fill="none" />
  </svg>;
  const emas = jenis === "emas";
  return <svg viewBox="0 0 60 60">
    {emas && <circle cx="30" cy="30" r="29" fill="#fff3a8" opacity=".75" />}
    {[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx="30" cy="15" rx="9.5" ry="12" fill={emas ? "#ffbe1a" : "#ff86b3"} stroke={emas ? "#c47a05" : "#d44a80"} strokeWidth="2" transform={`rotate(${r} 30 30)`} />)}
    <circle cx="30" cy="30" r="9.5" fill={emas ? "#fff6cf" : "#ffe27a"} stroke={emas ? "#c47a05" : "#d99414"} strokeWidth="2" />
    {emas && <path d="M26 30q1 4 4 4t4-4M26 27v.1M34 27v.1" stroke="#8a4f05" strokeWidth="2.4" strokeLinecap="round" fill="none" />}
  </svg>;
}

// ---------- Tujuh dunia, 1200×600. Tepi kiri dan kanan sama tinggi supaya bisa disambung. ----------
const awan = (x: number, y: number, s: number, warna = "#fff", o = 0.9) =>
  <path key={x + "-" + y} transform={`translate(${x} ${y}) scale(${s})`} opacity={o} d="M14 40Q0 40 0 28t14-13Q18 0 34 2q10-8 20 1 16-1 17 13 13 1 13 12T70 40Z" fill={warna} />;
const bintang = (n: number, benih: number) => Array.from({ length: n }, (_, i) => {
  const x = (i * 197 + benih * 61) % 1200, y = (i * 83 + benih * 37) % 430;
  return <circle key={i} className={i % 4 ? "" : "kedip"} cx={x} cy={y} r={i % 5 ? 2 : 3.6} fill={i % 3 ? "#fff" : "#ffe9a8"} />;
});
const pohon = (x: number, y: number, s: number) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M-6 0V-44H6V0Z" fill="#9a6433" /><circle cy="-66" r="34" fill="#3fa75f" /><circle cx="-20" cy="-50" r="22" fill="#4fbb6d" /><circle cx="22" cy="-52" r="22" fill="#359453" /></g>;
const gedung = (x: number, w: number, h: number, warna: string) => <g key={x}><rect x={x} y={560 - h} width={w} height={h} rx="8" fill={warna} />
  {Array.from({ length: Math.floor((h - 26) / 34) }, (_, r) => Array.from({ length: Math.floor((w - 14) / 28) }, (_, c) =>
    <rect key={r + "-" + c} x={x + 14 + c * 28} y={560 - h + 18 + r * 34} width="14" height="18" rx="3" fill={(r * 3 + c * 5 + x) % 4 ? "#fff4c4" : "#ffffff66"} />))}</g>;

const LANSKAP: ReactNode[] = [
  <>
    <circle cx="980" cy="110" r="52" fill="#ffd84f" /><circle cx="980" cy="110" r="72" fill="#ffe98f" opacity=".35" />
    {awan(120, 70, 1.6)}{awan(520, 150, 1.1)}{awan(760, 50, 1.3)}
    <path d="M0 450q160-110 330-30t380-20 300-10 190 60v150H0Z" fill="#b5e79a" /><path d="M0 500q200-60 420-14t420-16 360 30v100H0Z" fill="#84d071" />
    <g transform="translate(180 368) scale(1.05)"><path d="M0 132Q-26 132-22 104q2-20 16-26 4-26 26-32 8-28 34-28t34 28q22 6 26 32 14 6 16 26 4 28-22 28Z" fill="#f6b73c" /><path d="M-6 78h120M20 46h68" stroke="#dd9422" strokeWidth="7" strokeLinecap="round" /><path d="M38 132v-24q0-17 16-17t16 17v24Z" fill="#8a4f24" /><circle cx="16" cy="104" r="10" fill="#bfe7ff" stroke="#fff" strokeWidth="4" /><circle cx="92" cy="104" r="10" fill="#bfe7ff" stroke="#fff" strokeWidth="4" /></g>
    {pohon(520, 500, 1.1)}{pohon(900, 492, 0.9)}{pohon(1110, 510, 1.15)}
  </>,
  <>
    <circle cx="220" cy="120" r="50" fill="#fff0a6" />{awan(420, 60, 1.3)}{awan(860, 120, 1.7)}
    <rect y="390" width="1200" height="130" fill="#35b1dd" /><path d="M0 414q50-14 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0M0 452q50-14 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0" stroke="#9fe6f6" strokeWidth="6" fill="none" />
    <path d="M640 396h110l-18 28h-74Z" fill="#c4553a" /><path d="M694 300v92l54-6Zm-6 14v78l-38-6Z" fill="#fff" />
    <path d="M0 500q150-34 300-10t300 0 300 0 300 10v100H0Z" fill="#fbdc9b" />
    <path d="M170 520q14-90 40-140" stroke="#a96f3a" strokeWidth="16" strokeLinecap="round" fill="none" /><path d="M212 380q-70-34-104 16 54-20 104-10m0-6q40-60 96-20-52 0-94 24m-2-4q74 0 78 56-34-40-80-46m2-6Q180 320 130 330q44 10 78 46" fill="#2f9f62" />
    <path d="M940 520V430" stroke="#fff" strokeWidth="8" strokeLinecap="round" /><path d="M870 440q10-62 70-62t70 62Z" fill="#ef4f63" /><path d="M916 440q4-54 24-62 20 8 24 62Z" fill="#fff" />
    <path d="M470 540q0-26 18-26t18 26Zm26 0q2-34 24-34t24 34Z" fill="#e8b65e" /><path d="m1090 530 6-16 6 16 16 1-13 10 5 16-14-9-14 9 5-16-13-10Z" fill="#ff8a5c" />
  </>,
  <>
    {awan(90, 90, 1.4, "#fff", .8)}{awan(620, 60, 1.7, "#fff", .8)}{awan(980, 160, 1.1, "#fff", .8)}
    <path d="M0 470q300-90 600 0t600 0v130H0Z" fill="#93cfc6" />
    {gedung(20, 98, 210, "#5b8def")}{gedung(130, 74, 300, "#f28a5b")}{gedung(220, 126, 170, "#8f7be6")}{gedung(372, 90, 260, "#46b39a")}{gedung(482, 70, 190, "#ef6d86")}{gedung(570, 118, 330, "#4d79d8")}{gedung(706, 92, 200, "#f0ab3d")}{gedung(818, 76, 280, "#5fae6f")}{gedung(912, 130, 180, "#e2705a")}{gedung(1062, 112, 250, "#7a86e0")}
    <path d="M629 230V170" stroke="#4d79d8" strokeWidth="6" /><circle cx="629" cy="166" r="7" fill="#ffdf5a" />
    <rect y="556" width="1200" height="44" fill="#51607c" /><path d="M20 578h1180" stroke="#fff" strokeWidth="5" strokeDasharray="46 34" />
    <rect x="300" y="546" width="66" height="22" rx="9" fill="#ffcf3f" /><path d="M312 546q4-14 18-14h12q10 0 14 14Z" fill="#cfeeff" /><circle cx="316" cy="569" r="7" fill="#27324a" /><circle cx="350" cy="569" r="7" fill="#27324a" />
  </>,
  <>
    {["#f25c5c", "#ff9d3b", "#ffd53d", "#4fc177", "#4aa3f5", "#9168ee"].map((w, i) => <path key={w} d={`M${330 + i * 15} 520a${270 - i * 15} ${270 - i * 15} 0 0 1 ${540 - i * 30} 0`} stroke={w} strokeWidth="15" fill="none" opacity=".8" />)}
    {awan(60, 120, 1.7)}{awan(930, 90, 2)}{awan(500, 60, 1.2)}
    <g transform="translate(960 330)"><path d="M0 170V60h34v-30h34v30h34v-30h34v30h34v110Z" fill="#fff" stroke="#e3c4ec" strokeWidth="5" /><path d="M-4 60 17 14l21 46Zm136 0 21-46 21 46ZM64 30 85-24l21 54Z" fill="#c98be8" /><path d="M66 170v-34q0-19 19-19t19 19v34Z" fill="#e9b4f0" /><path d="M85-24v-22l20 8-20 8" fill="#ffc94a" stroke="#ffc94a" strokeWidth="3" /></g>
    <path d="M0 520q20-46 80-34 30-44 90-22 44-34 96 6 70-26 100 20 50-34 104 0 40-44 104-12 44-40 100 0 60-28 100 14 50-40 106-6 50-38 104 2 60-34 96 10 60-24 124 0 60-30 96 22v80H0Z" fill="#fff" /><path d="M0 566q60-30 130-6t150-8 160 8 170-10 170 10 150-10 170 6 100 10v34H0Z" fill="#f3dcf7" />
  </>,
  <>
    {bintang(56, 1)}<path d="M930 60a62 62 0 1 0 52 98 52 52 0 0 1-52-98" fill="#ffefb5" />
    <path d="M0 210q200-90 420-10t420-30 360 40v70q-180-80-360-20t-420 20T0 280Z" fill="#54e0b4" opacity=".22" /><path d="M0 260q240-70 480 0t720 0v50q-300-60-620 0T0 310Z" fill="#a685ff" opacity=".22" />
    <path d="M0 520 150 380l90 80 130-140 140 160 100-70 130 100 140-150 150 130 90-60 80 90v80H0Z" fill="#2d2f73" /><path d="m370 320 34 40-20 10-16-8-22 14-14-16Zm370 50 34 32-24 8-14-10-20 12-10-10Z" fill="#dfe6ff" transform="translate(0 0)" /><path d="M0 550q200-60 420-10t420-14 360 24v50H0Z" fill="#1c1d52" />
    {[[180, 240], [520, 150], [760, 260], [1080, 300]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><path d="M-13-16h26l5 32h-36Z" fill="#ff9d42" /><ellipse cy="12" rx="12" ry="6" fill="#ffe48a" /></g>)}
  </>,
  <>
    {bintang(90, 5)}
    <circle cx="260" cy="150" r="62" fill="#ff9668" /><path d="M200 132q60 26 122 0m-118 40q60 24 112 2" stroke="#e8683f" strokeWidth="10" fill="none" opacity=".7" />
    <g transform="translate(700 330)"><circle r="70" fill="#f3c86d" /><path d="M-66-22q66 24 132 0m-136 32q70 24 138 0" stroke="#dba03e" strokeWidth="11" fill="none" /><path d="M-66 24q-62 26-52 40 14 18 128-22T116-46q-8-16-56-2" stroke="#c9a6ff" strokeWidth="13" fill="none" strokeLinecap="round" /></g>
    <circle cx="1040" cy="130" r="40" fill="#5fd0c0" /><circle cx="1026" cy="120" r="9" fill="#3da597" /><circle cx="1054" cy="142" r="7" fill="#3da597" />
    <path d="m470 90 86-44-72 58Z" fill="#a7dcff" opacity=".8" /><circle cx="470" cy="100" r="13" fill="#eaf8ff" />
    <path d="M0 560q60-30 120-6t140-14 160 10 150-6 170 10 150-14 160 10 150 10v40H0Z" fill="#5a4691" /><circle cx="120" cy="582" r="15" fill="#48367a" /><circle cx="600" cy="576" r="20" fill="#48367a" /><circle cx="980" cy="584" r="14" fill="#48367a" />
  </>,
  <>
    {bintang(80, 9)}<circle cx="900" cy="150" r="78" fill="#3f93ea" /><path d="M850 110q30-26 52-4 4 24-22 28-10 20-34 8 -12-18 4-32m60 60q30-20 54 2-10 34-46 44-22-20-8-46" fill="#5fc777" /><path d="M836 180q24-10 40 2m40-90q26-6 40 10" stroke="#fff" strokeWidth="9" strokeLinecap="round" fill="none" opacity=".85" />
    <path d="M0 470q180-70 400-20t420-10 380 30v130H0Z" fill="#f4e6b0" /><path d="M0 530q240-40 500-10t700 10v70H0Z" fill="#e4cf8a" />
    {[[140, 500, 50], [420, 548, 66], [700, 494, 42], [960, 540, 74], [1110, 480, 30]].map(([x, y, r]) => <g key={x}><ellipse cx={x} cy={y} rx={r} ry={r * 0.32} fill="#cdb56c" /><ellipse cx={x} cy={y + r * 0.07} rx={r * 0.8} ry={r * 0.2} fill="#bda258" /></g>)}
    <path d="M560 474V350" stroke="#8a7a4a" strokeWidth="8" strokeLinecap="round" /><path d="M564 352h96l-20 28 20 28h-96Z" fill="#f6b73c" /><circle cx="600" cy="380" r="11" fill="#fff6d8" />
  </>,
];

/** Pemandangan yang bisa disambung ke samping. Hiasan milik murid ikut berdiri di kebun. */
export const Lanskap = memo(function Lanskap({ dunia, hiasan = [], kali = 2 }: { dunia: number; hiasan?: string[]; kali?: number }) {
  return <>{Array.from({ length: kali }, (_, i) => <div className="petak" key={i}>
    <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">{LANSKAP[dunia]}</svg>
    {dunia === 0 && hiasan.map((id, n) => <span key={id} className="hiasan-kebun" style={{ left: 30 + (n * 61) / hiasan.length + "%" }}><GambarHiasan id={id} /></span>)}
  </div>)}</>;
});
