import { useEffect, useMemo, useRef, useState, type ButtonHTMLAttributes } from "react";
import Dialog from "../components/Dialog";
import Lebah, { IkonApi, IkonHati, IkonMadu } from "../components/Lebah";
import { muatSoal } from "../data/bank";
import { useBahasa } from "../i18n";
import {
  BATAS_SALAH_UJIAN,
  MADU,
  SOAL_UJIAN,
  hariTampil,
  jalurDari,
  selesaikanSimpul,
  sisaMsHati,
  soalLatihanHati,
  soalUjian,
  statusSimpul,
  susunJalur,
  ubahJalur,
  type Simpul,
  type Unit,
} from "../lib/jalur";
import type { Kelas, Mapel, Progres, Soal } from "../types";

export interface SesiJalur {
  jenis: "pelajaran" | "ujian" | "hati";
  kelas: Kelas;
  soal: Soal[];
  simpulId?: string;
  /** simpul yang sudah pernah selesai dikerjakan ulang */
  ulang?: boolean;
  judul: string;
}

const KELAS: Kelas[] = [1, 2, 3, 4, 5, 6];
// Simpul berkelok seperti ular: geser kiri-kanan (px).
const GESER = [0, 44, 70, 44, 0, -44, -70, -44];
const HEKS = "polygon(50% 0, 96% 25%, 96% 75%, 50% 100%, 4% 75%, 4% 25%)";

export default function Jalur({
  progres,
  kelasAwal,
  ubah,
  onMulai,
  batasUnit,
  onLangganan,
}: {
  progres: Progres;
  kelasAwal: Kelas;
  ubah: (fn: (p: Progres) => Progres) => void;
  onMulai: (s: SesiJalur) => void;
  /** mode coba gratis: hanya topik sampai nomor ini yang terbuka */
  batasUnit?: number;
  onLangganan?: () => void;
}) {
  const { t, bahasa } = useBahasa();
  const j = jalurDari(progres);
  const [kelas, setKelas] = useState<Kelas>(j.kelas ?? kelasAwal);
  const [mapel, setMapel] = useState<Mapel>(j.mapel ?? "mtk");
  const [units, setUnits] = useState<Unit[] | null>(null);
  const [pilih, setPilih] = useState<string | null>(null);
  const [hatiHabis, setHatiHabis] = useState(false);
  const kiniRef = useRef<HTMLDivElement>(null);
  const sudahGulir = useRef(false);

  useEffect(() => {
    let batal = false;
    setUnits(null);
    muatSoal(kelas, mapel).then((bank) => !batal && setUnits(susunJalur(kelas, bank)));
    return () => {
      batal = true;
    };
  }, [kelas, mapel]);

  // Gulir ke pelajaran yang sedang dikerjakan saat jalur pertama kali tampil.
  useEffect(() => {
    if (!units || sudahGulir.current) return;
    sudahGulir.current = true;
    setTimeout(() => kiniRef.current?.scrollIntoView({ block: "center" }), 50);
  }, [units]);

  const gantiKelas = (k: Kelas) => {
    setKelas(k);
    setPilih(null);
    sudahGulir.current = false;
    ubah((p) => ubahJalur(p, (x) => ({ ...x, kelas: k })));
  };

  const gantiMapel = (m: Mapel) => {
    if (m === mapel) return;
    setMapel(m);
    setPilih(null);
    sudahGulir.current = false;
    ubah((p) => ubahJalur(p, (x) => ({ ...x, mapel: m })));
  };

  const hari = hariTampil(j);
  const menitHati = Math.ceil(sisaMsHati(j) / 60000);
  const kiniId = useMemo(() => (units ? units.flatMap((u) => u.simpul).find((s) => !j.selesai[s.id])?.id ?? null : null), [units, j.selesai]);
  const namaUnit = (u: Unit) => u.topik.map((x) => x[bahasa]).slice(0, 3).join(" · ") + (u.topik.length > 3 ? " …" : "");

  const mulai = (u: Unit, s: Simpul) => {
    if (s.jenis === "peti") {
      ubah((p) => ubahJalur(p, (x) => selesaikanSimpul(x, s.id, MADU.peti)));
      setPilih(null);
      return;
    }
    if (j.hati <= 0) return setHatiHabis(true);
    onMulai({
      jenis: s.jenis === "ujian" ? "ujian" : "pelajaran",
      kelas,
      soal: s.jenis === "ujian" ? soalUjian(u) : s.soal,
      simpulId: s.id,
      ulang: !!j.selesai[s.id],
      judul: namaUnit(u),
    });
  };

  const latihanHati = () => {
    if (!units) return;
    setHatiHabis(false);
    onMulai({ jenis: "hati", kelas, soal: soalLatihanHati(units, j, progres.salahIds), judul: t.hatiLatihJudul });
  };

  return (
    <main className="mx-auto w-full max-w-md pb-32 sm:pb-16">
      <div className="sticky top-0 z-20 border-b-2 border-[#E5E7EB] bg-white px-4 pb-2.5 sm:top-0 sm:rounded-b-2xl" style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 12px)" }}>
        <div className="flex items-center justify-between gap-2">
          <label className="relative">
            <span className="sr-only">{t.akunKelas}</span>
            <select
              value={kelas}
              onChange={(e) => gantiKelas(Number(e.target.value) as Kelas)}
              className="appearance-none rounded-xl border-2 border-[#E2E8F0] bg-white py-1.5 pl-3 pr-7 text-sm font-extrabold text-tinta focus:border-[#2563EB] focus:outline-none"
            >
              {KELAS.map((k) => (
                <option key={k} value={k}>
                  {t.jalurKelas(k)}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-redup" aria-hidden="true">▾</span>
          </label>
          <span className="flex items-center gap-1 text-base font-extrabold text-[#EA580C]" title={t.jalurHari}>
            <IkonApi mati={!hari} className="h-6 w-6" />
            <span className={hari ? "" : "text-[#94A3B8]"}>{hari}</span>
            <span className="sr-only">{t.jalurHari}</span>
          </span>
          <span className="flex items-center gap-1 text-base font-extrabold text-[#B7791F]" title={t.jalurMadu}>
            <IkonMadu className="h-6 w-6" />
            {j.madu}
            <span className="sr-only">{t.jalurMadu}</span>
          </span>
          <button
            type="button"
            onClick={() => j.hati < 5 && setHatiHabis(true)}
            className="flex items-center gap-1 text-base font-extrabold text-[#E11D48]"
            title={j.hati >= 5 ? t.hatiPenuh : t.hatiTunggu(menitHati)}
          >
            <IkonHati kosong={j.hati <= 0} className="h-6 w-6" />
            {j.hati}
            <span className="sr-only">{t.jalurHati}</span>
          </button>
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-1 rounded-xl bg-[#F1F5F9] p-1" role="tablist" aria-label={t.mapelLabel}>
          {(["mtk", "eng"] as Mapel[]).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mapel === m}
              onClick={() => gantiMapel(m)}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-sm font-extrabold transition-colors ${mapel === m ? "bg-white text-[#2563EB] shadow-[0_2px_0_#E2E8F0]" : "text-redup hover:text-tinta"}`}
            >
              <span aria-hidden="true">{m === "mtk" ? "🔢" : "🔤"}</span>
              {m === "mtk" ? t.mapelMtk : t.mapelEng}
            </button>
          ))}
        </div>
      </div>

      {!units && <p className="py-20 text-center font-semibold text-redup">{t.jalurMemuat}</p>}

      {units?.map((u) => {
        const premium = !!batasUnit && u.nomor > batasUnit;
        return (
        <section key={u.id} className="px-4 pt-5" aria-label={namaUnit(u)}>
          {premium && u.nomor === batasUnit! + 1 && (
            <div className="mb-6 rounded-2xl border-2 border-[#F2B53A] bg-[#FFF7E0] p-4 text-center">
              <p className="text-sm font-semibold leading-relaxed text-[#92400E]">{t.cobaBanner(units.length - batasUnit!)}</p>
              <TombolTebal className="mt-3 !h-12 !text-[15px]" onClick={onLangganan}>
                {t.jalurBerlangganan}
              </TombolTebal>
            </div>
          )}
          <div className={`rounded-[18px] px-4 py-3 text-white ${premium ? "bg-[#94A3B8] shadow-[0_5px_0_#64748B]" : "bg-[#2563EB] shadow-[0_5px_0_#1E40AF]"}`}>
            <p className={`flex items-center gap-1.5 text-xs font-extrabold tracking-[0.06em] ${premium ? "text-[#F1F5F9]" : "text-[#BFDBFE]"}`}>
              {premium && (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" aria-hidden="true">
                  <rect x="5" y="11" width="14" height="10" rx="2" />
                  <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </svg>
              )}
              {t.jalurBagian(u.bagian, u.nomor)}
            </p>
            <h2 className="mt-0.5 text-lg font-extrabold leading-snug">{namaUnit(u)}</h2>
          </div>
          <ol className="relative mt-14 flex flex-col items-center gap-5">
            {u.simpul.map((s, i) => {
              const st = premium ? "terkunci" : statusSimpul(units, j, s.id);
              const geser = GESER[i % GESER.length];
              const terbuka = pilih === s.id;
              const banyakPelajaran = u.simpul.filter((x) => x.jenis === "pelajaran").length;
              return (
                <li key={s.id} className="relative flex flex-col items-center" style={{ transform: `translateX(${geser}px)` }}>
                  {i === 1 && <Lebah ukuran={64} className="pointer-events-none absolute right-full top-0 mr-8" senang={st !== "terkunci"} />}
                  <div ref={s.id === kiniId ? kiniRef : undefined} className="relative">
                    {st === "kini" && !terbuka && (
                      <span className="absolute -top-11 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-xl border-2 border-[#E5E7EB] bg-white px-3 py-1.5 text-sm font-extrabold text-[#2563EB] motion-safe:animate-bounce">
                        {t.jalurMulai}
                      </span>
                    )}
                    <TombolSimpul simpul={s} status={st} onKlik={() => setPilih(terbuka ? null : s.id)} label={labelSimpul(s, banyakPelajaran)} />
                  </div>
                  {terbuka && (
                    <KartuSimpul
                      geser={geser}
                      warna={st === "terkunci" ? "abu" : s.jenis === "peti" || st === "selesai" ? "madu" : "biru"}
                      judul={labelSimpul(s, banyakPelajaran)}
                      isi={
                        premium
                          ? t.jalurPremium
                          : st === "terkunci"
                          ? t.jalurTerkunci
                          : s.jenis === "peti"
                            ? st === "selesai"
                              ? t.jalurPetiTerbuka
                              : t.jalurPetiIsi(MADU.peti)
                            : s.jenis === "ujian"
                              ? t.jalurUjianIsi(Math.min(SOAL_UJIAN, u.soal.length), BATAS_SALAH_UJIAN)
                              : t.jalurNSoal(s.soal.length)
                      }
                      tombol={
                        premium
                          ? t.jalurBerlangganan
                          : st === "terkunci" || (s.jenis === "peti" && st === "selesai")
                          ? undefined
                          : s.jenis === "peti"
                            ? t.jalurBukaPeti
                            : st === "selesai"
                              ? t.jalurUlangi(MADU.ulangi)
                              : t.jalurMulaiMadu(s.jenis === "ujian" ? MADU.ujian : MADU.pelajaran)
                      }
                      onTombol={() => (premium ? onLangganan?.() : mulai(u, s))}
                    />
                  )}
                </li>
              );
            })}
          </ol>
        </section>
        );
      })}

      {units && !kiniId && !batasUnit && <p className="mx-4 mt-8 rounded-2xl bg-[#FFF7E0] p-4 text-center font-semibold text-[#92400E]">{t.jalurTamat}</p>}

      {hatiHabis && (
        <Dialog judul={j.hati <= 0 ? t.hatiHabis : t.hatiLatihJudul} onTutup={() => setHatiHabis(false)}>
          <div className="flex items-center gap-3">
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }, (_, i) => (
                <IkonHati key={i} kosong={i >= j.hati} className="h-7 w-7" />
              ))}
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-redup">{t.hatiHabisIsi}</p>
          {j.hati < 5 && <p className="mt-2 text-sm font-bold text-[#E11D48]">{t.hatiTunggu(menitHati)}</p>}
          <div className="mt-5 grid gap-2.5">
            <TombolTebal warna="merah" onClick={latihanHati}>
              {t.hatiLatih}
            </TombolTebal>
            <button type="button" onClick={() => setHatiHabis(false)} className="h-11 rounded-2xl text-sm font-extrabold text-redup hover:bg-halaman">
              {t.pljTutupPembahasan}
            </button>
          </div>
        </Dialog>
      )}
    </main>
  );

  function labelSimpul(s: Simpul, banyak: number) {
    if (s.jenis === "peti") return t.jalurPeti;
    if (s.jenis === "ujian") return t.jalurUjian;
    return t.jalurPelajaran(s.nomor, banyak);
  }
}

function TombolSimpul({ simpul, status, onKlik, label }: { simpul: Simpul; status: "selesai" | "kini" | "terkunci"; onKlik: () => void; label: string }) {
  const [atas, bawah, ikon] =
    status === "terkunci" ? ["#E5E7EB", "#CBD5E1", "#9CA3AF"] : status === "kini" ? ["#2563EB", "#1E40AF", "#FFFFFF"] : ["#F2B53A", "#B7791F", "#FFFFFF"];
  return (
    <button type="button" onClick={onKlik} aria-label={label} className="group relative block h-[82px] w-[76px] focus-visible:outline-none">
      {status === "kini" && <span className="absolute -inset-2.5 rounded-full border-[5px] border-[#DBEAFE]" aria-hidden="true" />}
      <span className="absolute inset-x-0 bottom-0 top-[7px]" style={{ background: bawah, clipPath: HEKS }} aria-hidden="true" />
      <span
        className="absolute inset-x-0 bottom-[7px] top-0 grid place-items-center transition-transform group-active:translate-y-[5px]"
        style={{ background: atas, clipPath: HEKS }}
        aria-hidden="true"
      >
        <IkonSimpul jenis={simpul.jenis} warna={ikon} selesai={status === "selesai"} />
      </span>
    </button>
  );
}

function IkonSimpul({ jenis, warna, selesai }: { jenis: Simpul["jenis"]; warna: string; selesai: boolean }) {
  if (jenis === "peti")
    return (
      <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="9" width="18" height="11" rx="2" fill={warna === "#9CA3AF" ? "#9CA3AF" : "#92400E"} />
        <path d="M3 9a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v2H3z" fill={warna === "#9CA3AF" ? "#B0B7C3" : "#B45309"} />
        <rect x="10" y="10" width="4" height="5" rx="1" fill={warna === "#9CA3AF" ? "#E5E7EB" : "#FCD34D"} />
      </svg>
    );
  if (jenis === "ujian")
    return (
      <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 4h10v5a5 5 0 0 1-10 0z" fill={warna} />
        <path d="M10 14h4v4h-4zM7 20h10v2H7z" fill={warna} />
      </svg>
    );
  if (selesai)
    return (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={warna} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    );
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z" fill={warna} />
    </svg>
  );
}

function KartuSimpul({
  geser,
  warna,
  judul,
  isi,
  tombol,
  onTombol,
}: {
  geser: number;
  warna: "biru" | "madu" | "abu";
  judul: string;
  isi: string;
  tombol?: string;
  onTombol: () => void;
}) {
  const gaya = { biru: "bg-[#2563EB] text-white", madu: "bg-[#F2B53A] text-[#3B2600]", abu: "bg-[#F1F5F9] text-tinta" }[warna];
  return (
    <div className={`relative z-10 mt-4 w-[280px] rounded-2xl p-4 shadow-kartu ${gaya}`} style={{ transform: `translateX(${-geser}px)` }} role="region" aria-label={judul}>
      <p className="text-lg font-extrabold">{judul}</p>
      <p className={`mt-1 text-sm ${warna === "abu" ? "text-redup" : "opacity-90"}`}>{isi}</p>
      {tombol && (
        <button
          type="button"
          onClick={onTombol}
          className={`mt-3 h-12 w-full rounded-xl bg-white text-[15px] font-extrabold tracking-[0.03em] shadow-[0_4px_0_rgba(0,0,0,0.15)] active:translate-y-[3px] active:shadow-none ${warna === "madu" ? "text-[#B45309]" : "text-[#2563EB]"}`}
        >
          {tombol}
        </button>
      )}
    </div>
  );
}

export function TombolTebal({
  warna = "biru",
  varian,
  className = "",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { warna?: "biru" | "hijau" | "merah"; varian?: "garis" }) {
  const g = varian === "garis" ? "border-2 border-[#CBD5E1] bg-white !text-[#2563EB] shadow-[0_4px_0_#CBD5E1] hover:bg-[#F8FAFC]" : {
    biru: "bg-[#2563EB] shadow-[0_5px_0_#1E40AF] hover:bg-[#1D4ED8]",
    hijau: "bg-[#22C55E] shadow-[0_5px_0_#15803D] hover:bg-[#16A34A]",
    merah: "bg-[#F43F5E] shadow-[0_5px_0_#BE123C] hover:bg-[#E11D48]",
  }[warna];
  return (
    <button
      type="button"
      {...rest}
      className={`h-[54px] w-full rounded-2xl text-[17px] font-extrabold tracking-[0.04em] text-white transition-transform active:translate-y-[4px] active:shadow-none disabled:bg-[#E5E7EB] disabled:text-[#9CA3AF] disabled:shadow-[0_5px_0_#CBD5E1] ${g} ${className}`}
    />
  );
}
