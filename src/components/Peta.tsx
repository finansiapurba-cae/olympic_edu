import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { useBahasa } from "../i18n";
import { BATAS_SALAH_UJIAN, MADU, SOAL_UJIAN, lulus, simpulKini, statusSimpul, tumbuh, type Simpul, type Unit } from "../lib/jalur";
import type { StatusJalur } from "../types";
import KartuKata from "./KartuKata";
import Bibi from "./Bibi";
import Bunga from "./Bunga";
import Ikon from "./Ikon";
import Lebah, { IkonMadu } from "./Lebah";
import "./Peta.css";

// Baris berkelok, dari kiri atas. Koordinat dalam persen. Topik panjang memakai tiga baris.
function posisi(jumlah: number) {
  if (jumlah > 6) {
    const baris = [Math.floor(jumlah / 3), Math.ceil(jumlah / 3), jumlah - Math.floor(jumlah / 3) - Math.ceil(jumlah / 3)];
    // Baris pertama lebih pendek: sudut kanan atas milik Bibi.
    const batas = [[14, 58], [84, 16], [16, 84]];
    return baris.flatMap((n, b) => Array.from({ length: n }, (_, i) =>
      [batas[b][0] + i * (batas[b][1] - batas[b][0]) / (n - 1), [18, 49, 80][b] + (i % 2 ? -5 : 3)]));
  }
  const atas = Math.ceil(jumlah / 2);
  const bawah = jumlah - atas;
  return Array.from({ length: jumlah }, (_, i) => i < atas
    ? [16 + i * 46 / (atas - 1), i % 2 ? 20 : 33]
    : [82 - (i - atas) * 53 / (bawah - 1), (i - atas) % 2 ? 78 : 65]
  );
}

export default function Peta({ units, j, batasUnit, onMulai, onLangganan, children, topicLink, onTheory }: {
  topicLink?: string;
  onTheory: (id: string) => void;
  children?: ReactNode;
  units: Unit[];
  j: StatusJalur;
  batasUnit?: number;
  onMulai: (u: Unit, s: Simpul) => void;
  onLangganan?: () => void;
}) {
  const { t, bahasa } = useBahasa();
  const [topik, setTopik] = useState<number | null>(() => {
    const index = units.findIndex(u => u.id === topicLink);
    return index < 0 ? null : index;
  });
  const [pilih, setPilih] = useState<string | null>(null);
  const kini = simpulKini(units, j);
  // Topik yang lulus tetap terbuka, jadi topik aktif adalah yang pertama belum lulus.
  const indeks = units.findIndex((u) => !lulus(u, j));
  const aktif = Math.min(indeks < 0 ? units.length - 1 : indeks, (batasUnit ?? units.length) - 1);
  const nomor = topik ?? aktif;
  const unit = units[nomor];
  const premium = (u: Unit) => u.nomor > (batasUnit ?? units.length);
  const status = (u: Unit, s: Simpul) =>
    premium(u) ? "terkunci" : statusSimpul(u, s, j, kini);
  const langkah = unit.simpul;
  const simpul = langkah.find((s) => s.id === pilih) ?? langkah.find((s) => s.id === kini)
    ?? langkah.find((s) => status(unit, s) === "terbuka") ?? langkah[0];
  const st = status(unit, simpul);
  const langsung = (s: Simpul) => s.jenis === "pelajaran" && status(unit, s) !== "terkunci";
  const available = !premium(unit) && nomor <= aktif;
  const titik = posisi(langkah.length);
  const bunga = units.map((u) => u.simpul.filter((s) => j.selesai[s.id]).length);
  const mekar = units.filter((u) => lulus(u, j)).length;
  const nama = (u: Unit) => u.topik.map((x) => x[bahasa]).join(" · ");
  const banyak = langkah.filter((s) => s.jenis === "pelajaran").length;
  const label = (s: Simpul) => s.jenis === "peti" ? t.jalurPeti : s.jenis === "ujian" ? t.jalurUjian : t.jalurPelajaran(s.nomor, banyak);
  const kebun = useRef<HTMLDivElement>(null);
  const peta = useRef<HTMLElement>(null);
  const daftar = useRef<HTMLDivElement>(null);
  const lihat = (i: number) => {
    setTopik(i);
    setPilih(null);
  };

  useEffect(() => {
    const list = daftar.current;
    const item = list?.children[nomor] as HTMLElement | undefined;
    if (list && item && (item.offsetTop < list.scrollTop || item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight)) {
      list.scrollTop = item.offsetTop - (list.clientHeight - item.offsetHeight) / 2;
    }
  }, [nomor]);

  const isi = premium(unit) ? t.jalurPremium
    : st === "terkunci" ? t.jalurTerkunci
    : simpul.jenis === "peti" ? st === "selesai" ? t.jalurPetiTerbuka : t.jalurPetiIsi(MADU.peti)
    : simpul.jenis === "ujian" ? t.jalurUjianIsi(Math.min(SOAL_UJIAN, unit.soal.length), BATAS_SALAH_UJIAN)
    : t.jalurNSoal(simpul.soal.length);
  const tombol = premium(unit) ? t.jalurBerlangganan
    : st === "terkunci" || (simpul.jenis === "peti" && st === "selesai") ? t.jalurKeKini
    : simpul.jenis === "peti" ? t.jalurBukaPeti
    : st === "selesai" ? t.jalurUlangi(MADU.ulangi) : t.jalurMulaiMadu(MADU[simpul.jenis]);
  const buka = (target: Simpul) => {
    setPilih(null);
    onMulai(unit, target);
  };
  const pilihLangkah = (target: Simpul) => {
    if (langsung(target)) return buka(target);
    setPilih(target.id);
  };
  const mulai = () => {
    if (premium(unit)) return onLangganan?.();
    if (st === "terkunci" || (simpul.jenis === "peti" && st === "selesai")) return lihat(aktif);
    buka(simpul);
  };

  return (
    <div className="adventure">
      <section className="map-card" ref={peta} aria-label={nama(unit)}>
        <div className="map-heading">
          <button type="button" aria-label={t.sebelumTopik} disabled={!nomor} onClick={() => lihat(nomor - 1)}><Ikon nama="kembali" tebal={3} /></button>
          <div>
            <p>{t.jalurBagian(unit.bagian, unit.nomor)} · {t.jalurNSoal(unit.soal.length)}</p>
            <h1>{nama(unit)}</h1>
          </div>
          <button type="button" aria-label={t.sesudahTopik} disabled={nomor === units.length - 1} onClick={() => lihat(nomor + 1)}><Ikon nama="kembali" className="h-5 w-5 rotate-180" tebal={3} /></button>
        </div>
        <div className="map-stage">
        <div className="landscape" data-long={langkah.length > 6}>
          {!available && <Lebah ukuran={135} className="guide melayang" />}
          <svg className="route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <polyline points={titik.map(([x,y]) => x + "," + y).join(" ")} fill="none" stroke="white" strokeWidth="6" strokeDasharray="5 13" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <ol>
            {langkah.map((s, i) => (
              <li key={s.id} style={{ left: titik[i][0] + "%", top: titik[i][1] + "%" }}>
                <button type="button" onClick={() => pilihLangkah(s)} aria-label={label(s)}
                  aria-pressed={langsung(s) ? undefined : s.id === simpul.id} data-selected={s.id === simpul.id}
                  aria-current={status(unit, s) === "kini" ? "step" : undefined} className={status(unit, s)}>
                  {status(unit, s) === "selesai" ? <Ikon nama="centang" tebal={3} />
                    : s.jenis === "ujian" ? <svg viewBox="0 0 40 40" aria-hidden="true">
                      <path d="M10 9H3q0 13 12 13m15-13h7q0 13-12 13M20 23v9" fill="none" stroke="#cd7310" strokeWidth="3.5"/>
                      <path d="M10 5h20v10a10 10 0 01-20 0Z" fill="#ffcb2f" stroke="#ed9314" strokeWidth="2.5"/>
                      <path d="m20 8 2 4 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1Z" fill="white"/>
                      <rect x="10" y="30" width="20" height="6" rx="2" fill="#dc8126"/>
                    </svg>
                    : s.jenis === "peti" ? <svg viewBox="0 0 40 40" aria-hidden="true">
                      <rect x="3" y="8" width="34" height="27" rx="6" fill="#ffc037" stroke="#a95017" strokeWidth="2.5" />
                      <path d="M5 22h30v8H5zm1-4q0-7 5-7h18q5 0 5 7Z" fill="#d66924" />
                      <path d="M11 9v24m18-24v24" stroke="#ffdb64" strokeWidth="4" />
                      <rect x="15" y="16" width="10" height="11" rx="3" fill="#ffe374" stroke="#a95017" strokeWidth="2"/>
                      <circle cx="20" cy="21" r="2" fill="#713615"/>
                    </svg>
                    : s.nomor}
                  {status(unit, s) === "terkunci" && <span><Ikon nama="kunci" tebal={2.5} /></span>}
                  {s.jenis === "pelajaran" && status(unit, s) === "kini" && (
                    <span className="lesson-play" aria-hidden="true">
                      <svg viewBox="0 0 16 16" fill="currentColor"><path d="M4 2.7a1 1 0 0 1 1.5-.86l8.2 5.3a1 1 0 0 1 0 1.72l-8.2 5.3A1 1 0 0 1 4 13.3Z" /></svg>
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ol>
        </div>
        {available && <Bibi key={unit.id} pool={unit.soal}
          words={unit.soal[0].mapel === "zh" ? units.slice(0, aktif + 1).flatMap(u => u.soal.filter(q => !q.suaraAkhir)) : undefined} />}
        </div>
        <div className="step-info">
          <div aria-live="polite">
            <h2>{label(simpul)}</h2>
            <p>{isi}{langsung(simpul) && (
              <span className="lesson-reward"><IkonMadu />+{st === "selesai" ? MADU.ulangi : MADU.pelajaran} {t.jalurMadu}</span>
            )}</p>
          </div>
          {!premium(unit) && <button type="button" className="cards-link theory-link" onClick={()=>onTheory(unit.id)}>
            <Ikon nama="buku" /> {t.menuTeori}
          </button>}
          {available && unit.soal[0].mapel === "zh" && (
            <KartuKata key={unit.id} words={unit.soal.filter((s) => !s.suaraAkhir)} />
          )}
          {!langsung(simpul) && (
            <button type="button" className="start-step" onClick={mulai}>{tombol}<Ikon nama="maju" tebal={3} /></button>
          )}
        </div>
        {children}
        <button type="button" className="garden-jump" onClick={() => kebun.current?.scrollIntoView({block:"start"})}>
          {t.lihatKebun} <Ikon nama="turun" />
        </button>
      </section>
      <div className="garden" ref={kebun}>
        <div className="garden-intro">
          <h2>{t.kebun}</h2>
          <p>{t.kebunIsi}</p>
          <div className="bloom-count"><Bunga nomor={unit.nomor} selesai={1} total={1} /> {mekar}/{units.length} {t.mekar}</div>
        </div>
        <div ref={daftar} className="plants" role="group" aria-label={t.pilihTopik}>
          {units.map((u, i) => (
            <button key={u.id} type="button" aria-pressed={nomor === i} onClick={() => {
              lihat(i);
              peta.current?.scrollIntoView({block:"nearest"});
            }}>
              <Bunga nomor={u.nomor} selesai={tumbuh(u, j)} total={u.simpul.length} />
              <span>
                <strong>{u.nomor}. {nama(u)}</strong>
                <span className="flex items-center gap-2">
                  <span className="growth"><span style={{ width: bunga[i] / u.simpul.length * 100 + "%" }} /></span>
                  {bunga[i]}/{u.simpul.length}
                </span>
              </span>
              <Ikon nama={premium(u) || i > aktif ? "kunci" : "kembali"} className={i > aktif ? "h-4 w-4" : "h-5 w-5 rotate-180 text-blue-600"} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
