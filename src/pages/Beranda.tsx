import { useMemo, useState } from "react";
import { PracticeSets, PracticeExplorer } from "../components/PracticeSets";
import Tombol from "../components/Tombol";
import BarKemajuan from "../components/BarKemajuan";
import Ikon from "../components/Ikon";
import { meta, muatSemuaPaket } from "../data/bank";
import { useResource } from "../lib/loading";
import { packsForGrade } from "../lib/practiceRound";
import { LoadPanel } from "../components/Recovery";
import { useBahasa } from "../i18n";
import { kunciKelompok, salahUntukKelas } from "../lib/progres";
import type { Kelas, PengaturanSesi, PilihanTingkat, Progres } from "../types";

const TINGKAT: PilihanTingkat[] = ["mudah", "sedang", "sulit", "campuran"];
const DURASI = [10, 15, 20, 30, 45, 60];
const noPacks = async () => [];


export default function MathPractice({ kelas, sets, trial, progres, awal, onMulai, onMasukan, onGrade }: { kelas:Kelas; onGrade: (grade:Kelas) => void; sets:boolean; trial:boolean; progres: Progres; awal: PengaturanSesi; onMulai: (s: PengaturanSesi) => void; onMasukan?: () => void }) {
  const { t } = useBahasa();
  const picker = { kelas, trial, progres, awal, onMulai, sets, onGrade };
  const {value: bank, error, retry} = useResource(sets ? muatSemuaPaket : noPacks);
  const packs = useMemo(() => packsForGrade(bank ?? [], kelas), [bank, kelas]);
  const [tingkat, setTingkat] = useState<PilihanTingkat>(awal.tingkat);
  const [pakaiTimer, setPakaiTimer] = useState(awal.mode === "simulasi");
  const [durasi, setDurasi] = useState(awal.durasiMenit);

  const m = meta.kelas[kelas];
  const jumlahTingkat = (x: PilihanTingkat) => (x === "campuran" ? m.total : m.tingkat[x] ?? 0);
  const tersedia = jumlahTingkat(tingkat);
  const mode = pakaiTimer ? "simulasi" : "latihan";
  const sudah = progres.sudahDikerjakan[kunciKelompok({ kelas, tingkat, mode })]?.length ?? 0;
  const salah = salahUntukKelas(progres, kelas).length;
  const mulai = (md: PengaturanSesi["mode"]) => onMulai({ kelas, tingkat, mode: md, durasiMenit: durasi });

  if (sets && !bank) return <LoadPanel label={t.menyiapkan} error={error} retry={retry} />;
  return (
    <div className="mx-auto max-w-3xl pb-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white px-4 py-3 font-extrabold text-tinta shadow-kartu">
        <span>{trial ? "🔒 " : ""}{sets ? <span className="ps-total">{t.nSoal(packs.reduce((sum,p) => sum + p.total,0))}</span> : t.kelasN(kelas)}
          {trial && <button type="button" onClick={()=>mulai(mode)} className="ml-2 rounded-xl bg-blue-50 px-3 py-2 text-sm text-blue-700">{t.jalurBerlangganan}</button>}
        </span>
        <span className="text-sm text-redup">{progres.skor} {t.poinMadu}</span>
        {onMasukan && <button type="button" onClick={onMasukan} aria-label={t.masukanJudul} className="rounded-xl bg-blue-50 p-2 text-blue-700">
          <Ikon nama="pesan" className="h-5 w-5" />
        </button>}
      </div>
        {!sets && <section id="pilih-latihan" className="rounded-3xl bg-white p-5 shadow-kartu sm:p-8">
          <h2 className="text-2xl font-extrabold text-tinta">{t.latihanAcak}</h2>
          <div className="mt-3 grid gap-6">
            <div>
              <p className="mt-2 text-sm text-redup">{t.tersedia(m.total, kelas, m.tingkat.mudah ?? 0, m.tingkat.sedang ?? 0, m.tingkat.sulit ?? 0)}</p>
            </div>

            <fieldset>
              <legend className="mb-2 block text-sm font-semibold text-tinta">{t.tingkatKesulitan}</legend>
              <div className="flex flex-wrap gap-2">
                {TINGKAT.map((x) => (
                  <label
                    key={x}
                    className={`flex cursor-pointer items-baseline gap-1.5 rounded-full px-4 py-2 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-utama/20 ${
                      tingkat === x ? "bg-tinta text-white" : "border-[1.5px] border-[#CBD5E1] bg-white text-tinta hover:border-utama/50"
                    }`}
                  >
                    <input type="radio" name="tingkat" value={x} checked={tingkat === x} onChange={() => setTingkat(x)} className="sr-only" />
                    <span className="text-sm font-bold">{t.tingkat[x]}</span>
                    <span className="text-xs tabular-nums opacity-70">{jumlahTingkat(x)}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-2 block text-sm font-semibold text-tinta">{t.mode}</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {[
                  { v: false, judul: t.latihanBebas, ket: t.latihanBebasKet },
                  { v: true, judul: t.simulasi, ket: t.simulasiKet },
                ].map((o) => (
                  <label
                    key={String(o.v)}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-utama/20 ${
                      pakaiTimer === o.v ? "border-utama bg-gradient-to-br from-utama-muda to-white" : "border-garis hover:border-utama/40"
                    }`}
                  >
                    <input type="radio" name="mode" checked={pakaiTimer === o.v} onChange={() => setPakaiTimer(o.v)} className="mt-1 accent-utama" />
                    <span>
                      <span className="block text-sm font-bold text-tinta">{o.judul}</span>
                      <span className="block text-sm text-redup">{o.ket}</span>
                    </span>
                  </label>
                ))}
              </div>
              {pakaiTimer && (
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <label htmlFor="durasi" className="text-sm font-medium text-tinta">
                    {t.lamaSimulasi}
                  </label>
                  <select
                    id="durasi"
                    value={durasi}
                    onChange={(e) => setDurasi(Number(e.target.value))}
                    className="rounded-lg border border-garis bg-halaman px-3 py-2 text-sm font-semibold focus:border-utama focus:outline-none"
                  >
                    {DURASI.map((d) => (
                      <option key={d} value={d}>
                        {t.nMenit(d)}
                      </option>
                    ))}
                  </select>
                  <span className="text-sm text-redup">{t.waktuHabisOtomatis}</span>
                </div>
              )}
            </fieldset>

            <BarKemajuan nilai={sudah} maks={tersedia} label={t.sudahDikerjakanLabel(kelas, t.tingkat[tingkat])} />

            <div className="grid gap-3">
              <Tombol onClick={() => mulai(mode)} disabled={!tersedia} className="w-full py-4 text-lg">
                {t.mulai}
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.64l-4.22-4.22a.75.75 0 111.06-1.06l5.5 5.5a.75.75 0 010 1.06l-5.5 5.5a.75.75 0 11-1.06-1.06l4.22-4.22H3.75A.75.75 0 013 10z" clipRule="evenodd" />
                </svg>
              </Tombol>
              <Tombol varian="kedua" onClick={() => mulai("ulang")} disabled={!salah} className="w-full">
                {salah ? t.ulangiSalahN(salah) : t.ulangiSalah}
              </Tombol>
              {!salah && <p className="-mt-1 text-center text-xs text-redup">{t.belumAdaSalah(kelas)}</p>}
            </div>
          </div>
        </section>}

      {sets && (packs.length ? <PracticeSets {...picker} available={packs} /> : <p>{t.kosongJudul}</p>)}
      <PracticeExplorer {...picker} />
    </div>
  );
}
