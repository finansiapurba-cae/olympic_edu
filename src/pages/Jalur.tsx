import Activities, { ActivityDialog, type Kegiatan } from "../components/Activities";
import Misi from "../components/Misi";
import { catatMisi, sisaMadu, type Tugas } from "../lib/misi";
import { SoundButton } from "../components/SoundPanel";
import type { ModeMandarin } from "../components/KelasMandarin";
import MandarinVoice from "../components/MandarinVoice";
import { lazy, Suspense, useEffect, useRef, useState, type ButtonHTMLAttributes } from "react";
import Dialog from "../components/Dialog";
import Peta from "../components/Peta";
import { IkonApi, IkonHati, IkonMadu } from "../components/Lebah";
import { muatSoal } from "../data/bank";
import { useBahasa } from "../i18n";
import {
  MADU,
  hariTampil,
  jalurDari,
  lulus,
  selesaikanSimpul,
  simpulKini,
  sisaMsHati,
  soalLatihanHati,
  soalUjian,
  susunJalur,
  ubahJalur,
  type Simpul,
  type Unit,
} from "../lib/jalur";
import Lipat from "../components/Lipat";
import { translate } from "../lib/bibi";
import MathPractice from "./Beranda";
import { RUMPUN, SAINS, isSains, rumpunDari, type Rumpun } from "../lib/mapel";
import type { Huruf, Kelas, Mapel, Progres, Sains, Soal, PengaturanSesi } from "../types";

const KelasMandarin = lazy(() => import("../components/KelasMandarin"));
const Theory = lazy(() => import("./Theory"));

export interface SesiJalur {
  jenis: "pelajaran" | "ujian" | "hati";
  kelas: Kelas;
  soal: Soal[];
  simpulId?: string;
  /** simpul yang sudah pernah selesai dikerjakan ulang */
  ulang?: boolean;
  topik?: Unit["topik"];
  bunga?: { nomor: number; selesai: number; total: number };
}

const KELAS: Kelas[] = [1, 2, 3, 4, 5, 6];
const IKON_MAPEL: Record<Rumpun, [string, string]> = {
  mtk: ["±", "text-orange-600"],
  eng: ["Aa", "text-blue-600"],
  zh: ["文", "text-rose-700"],
  sains: ["⚛", "text-emerald-700"],
};
export default function Jalur({
  theory, topicLink, switchView,
  progres,
  kelasAwal,
  practiceStart, settings, onPractice, onFeedback,
  storageKey,
  ubah,
  onMulai,
  batasUnit,
  onLangganan,
  onJawabKebun,
}: {
  theory: boolean;
  topicLink?: string;
  switchView: (id: string) => void;
  progres: Progres;
  kelasAwal: Kelas;
  practiceStart:boolean;
  settings:PengaturanSesi;
  onPractice:(s:PengaturanSesi)=>void;
  onFeedback?:()=>void;
  storageKey: string;
  ubah: (fn: (p: Progres) => Progres) => void;
  onMulai: (s: SesiJalur) => void;
  /** mode coba gratis: hanya topik sampai nomor ini yang terbuka */
  batasUnit?: number;
  onLangganan?: () => void;
  /** jawaban Kebun Harian untuk dashboard guru */
  onJawabKebun?: (soal: Soal, pilihan: Huruf, benar: boolean) => void;
}) {
  const { t, bahasa } = useBahasa();
  const tr = translate(bahasa);
  const j = jalurDari(progres);
  const [kelas, setKelas] = useState<Kelas>(j.kelas ?? kelasAwal);
  const [mapel, setMapel] = useState<Mapel>(practiceStart ? "mtk" : j.mapel ?? "mtk");
  const [mode, setMode] = useState<ModeMandarin | "map" | "sets">(practiceStart && settings.mode==="paket" ? "sets" : "map");
  const [sainsKini, setSainsKini] = useState<Sains>(isSains(j.mapel) ? j.mapel : "bio");
  const [units, setUnits] = useState<Unit[] | null>(null);
  const [hatiHabis, setHatiHabis] = useState(false);
  const [kegiatan, setKegiatan] = useState<Kegiatan | null>(null);
  useEffect(() => {
    let batal = false;
    setUnits(null);
    muatSoal(kelas, mapel).then((bank) => !batal && setUnits(susunJalur(kelas, bank)));
    return () => {
      batal = true;
    };
  }, [kelas, mapel]);

  // Kembali dari latihan campuran: buka lagi bagian itu di bawah peta.
  const campuran = useRef<HTMLElement>(null);
  const keCampuran = useRef(practiceStart && settings.mode !== "paket");
  useEffect(() => {
    if (!units || !keCampuran.current) return;
    keCampuran.current = false;
    campuran.current?.scrollIntoView({ block: "start" });
  }, [units]);

  const gantiKelas = (k: Kelas) => {
    if (k === kelas) return;
    setUnits(null);
    setKelas(k);
    ubah((p) => ubahJalur(p, (x) => ({ ...x, kelas: k })));
  };

  const gantiMapel = (m: Mapel) => {
    if (m === mapel) return;
    setUnits(null);
    setMapel(m);
    if (isSains(m)) setSainsKini(m);
    setMode("map");
    ubah((p) => ubahJalur(p, (x) => ({ ...x, mapel: m })));
  };

  const sains = isSains(mapel);
  const hari = hariTampil(j);
  const menitHati = Math.ceil(sisaMsHati(j) / 60000);

  const mulai = (u: Unit, s: Simpul) => {
    if (s.jenis === "peti") {
      ubah((p) => ubahJalur(p, (x) => selesaikanSimpul(x, s.id, MADU.peti)));
      return;
    }
    if (j.hati <= 0) return setHatiHabis(true);
    onMulai({
      jenis: s.jenis === "ujian" ? "ujian" : "pelajaran",
      kelas,
      soal: s.jenis === "ujian" ? soalUjian(u) : s.soal,
      simpulId: s.id,
      ulang: !!j.selesai[s.id],
      topik: u.topik,
      bunga: j.selesai[s.id] ? undefined : {
        nomor: u.nomor,
        selesai: s.jenis === "ujian" || lulus(u, j) ? u.simpul.length : u.simpul.filter((x) => j.selesai[x.id]).length + 1,
        total: u.simpul.length,
      },
    });
  };

  // Misi hari ini: setiap langkah langsung membuka kegiatannya.
  const pilihTugas = (tugas: Tugas) => {
    if (tugas === "kebun") return setKegiatan("daily");
    if (tugas === "jelajah") return sains ? setKegiatan("lab") : mapel === "mtk" ? setKegiatan("find") : setMode("stories");
    const terbuka = units?.slice(0, batasUnit) ?? [];
    const kini = simpulKini(terbuka, j);
    const unit = terbuka.find((u) => u.simpul.some((s) => s.id === kini)) ?? terbuka[terbuka.length - 1];
    if (!unit) return;
    const simpul = unit.simpul.find((s) => s.id === kini);
    // Peti dibuka murid sendiri di peta. Kalau semua sudah selesai, ulangi satu pelajaran.
    if (simpul?.jenis === "peti") return document.querySelector(".map-card")?.scrollIntoView({ block: "start" });
    mulai(unit, simpul ?? unit.simpul[0]);
  };

  const latihanHati = () => {
    if (!units) return;
    setHatiHabis(false);
    onMulai({ jenis: "hati", kelas, soal: soalLatihanHati(units.slice(0, batasUnit), j, progres.salahIds) });
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-3 pb-14 sm:px-6 sm:pb-6">
      <div className="map-toolbar mt-2 sm:mt-4" data-theory={theory}>
        <div className="flex items-center justify-between gap-3 sm:gap-6">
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
          <SoundButton />
          {!theory && <><span className="flex items-center gap-1 text-base font-extrabold text-[#EA580C]" title={t.jalurHari}>
            <IkonApi mati={!hari} className="h-6 w-6" />
            <span className={hari ? "" : "text-[#94A3B8]"}>{hari}</span>
            <span className="sr-only">{t.jalurHari}</span>
          </span>
          <span className="flex items-center gap-1 text-base font-extrabold text-[#B7791F]" title={t.jalurMadu}>
            <IkonMadu className="h-6 w-6" />
            {sisaMadu(progres)}
            <span className="sr-only">{t.jalurMadu}</span>
          </span>
          <button
            type="button"
            disabled={j.hati >= 5}
            onClick={() => setHatiHabis(true)}
            className="flex items-center gap-1 text-base font-extrabold text-[#E11D48]"
            title={j.hati >= 5 ? t.hatiPenuh : t.hatiTunggu(menitHati)}
          >
            <IkonHati kosong={j.hati <= 0} className="h-6 w-6" />
            {j.hati}
            <span className="sr-only">{t.jalurHati}</span>
          </button></>}
        </div>
        <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#F1F5F9] p-1" role="group" aria-label={t.mapelLabel}>
          {RUMPUN.map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={rumpunDari(mapel) === m}
              onClick={() => rumpunDari(mapel) !== m && gantiMapel(m === "sains" ? sainsKini : m)}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-sm font-extrabold transition-colors ${rumpunDari(mapel) === m ? "bg-white text-[#2563EB] shadow-[0_2px_0_#E2E8F0]" : "text-redup hover:text-tinta"}`}
            >
              <span aria-hidden="true" className={IKON_MAPEL[m][1]}>{IKON_MAPEL[m][0]}</span>
              {t.mapelTab[m]}
            </button>
          ))}
        </div>
      </div>

      {sains && (
        <div className="chinese-tabs science-tabs" role="group" aria-label={t.mapelTab.sains}>
          {SAINS.map((m, i) => (
            <button type="button" key={m} aria-pressed={mapel === m} onClick={() => gantiMapel(m)}>
              <span aria-hidden="true">{["🌿", "🧪", "🚀"][i]}</span>{t.mapelTab[m]}
            </button>
          ))}
        </div>
      )}
      {theory && (!units ? <p className="py-10 text-center">{t.jalurMemuat}</p> :
        <Suspense fallback={<p className="py-10 text-center">{t.jalurMemuat}</p>}>
          <Theory key={mapel+kelas} units={units} subject={mapel} topicLink={topicLink} onMap={switchView}
            stars={progres.theoryStars ?? {}} limit={batasUnit} subscribe={onLangganan}
            earn={id=>ubah(p=>p.theoryStars?.[id] ? p : {
              ...p, theoryStars:{...p.theoryStars,[id]:true}, activities:(p.activities ?? 0)+1,
            })} />
        </Suspense>)}
      {!theory && <>
      {mapel==="mtk" && (
        <div className="chinese-tabs math-tabs" role="group" aria-label={t.mapelTab.mtk}>
          {(["map","sets"] as const).map((id,i)=>
            <button type="button" key={id} aria-pressed={mode===id} onClick={()=>setMode(id)}>
              {[t.mandarinTabs[0],t.paketJudul][i]}
            </button>)}
        </div>
      )}
      {mapel==="mtk" && mode==="sets" &&
        <MathPractice kelas={kelas} sets trial={!!batasUnit} progres={progres} awal={settings}
          onMulai={batasUnit ? ()=>onLangganan?.() : onPractice} onMasukan={onFeedback} />}
      {mapel === "zh" && (
        <div className="chinese-tools">
          <div className="chinese-tabs" role="group" aria-label={t.mapelZh}>
            {(["map","stories","video","tocfl"] as const).map((id,i) => (
              <button key={id} aria-pressed={mode===id} onClick={() => setMode(id)}>
                {t.mandarinTabs[i]}
              </button>
            ))}
          </div>
          {mode==="map" && <MandarinVoice />}
        </div>
      )}
      {mapel==="eng" && (
        <div className="chinese-tabs english-tabs" role="group" aria-label="English">
          {(["map","stories","video"] as const).map((id,i)=>
            <button key={id} aria-pressed={mode===id} onClick={()=>setMode(id)}>{t.mandarinTabs[i]}</button>)}
        </div>
      )}
      {mode !== "map" && mode !== "sets" && (mapel === "zh" || mapel === "eng") && (
        <Suspense fallback={<p className="py-10 text-center">{t.jalurMemuat}</p>}>
          <KelasMandarin key={mapel+mode} mode={mode} english={mapel==="eng"} storageKey={storageKey}
            completed={(mapel==="eng"?progres.englishMedia:progres.mandarin) ?? {}}
            trial={!!batasUnit} onLangganan={onLangganan}
            finish={(id) => ubah((p) => {
              const field=mapel==="eng"?"englishMedia":"mandarin";
              return catatMisi({...p,[field]:{...p[field],[id]:1}}, "jelajah");
            })} />
        </Suspense>
      )}
      {mode === "map" && !units && <p className="py-20 text-center font-semibold text-redup">{t.jalurMemuat}</p>}

      {mode === "map" && units && units.length > 0 && (
        <>
          <Misi progress={progres} grade={kelas} subject={mapel} update={ubah} onPilih={pilihTugas} onRumah={() => setKegiatan("home")} />
          <Peta key={mapel + kelas} units={units} j={j} batasUnit={batasUnit} onMulai={mulai} onLangganan={onLangganan}
            topicLink={topicLink} onTheory={switchView}>
            <Activities subject={mapel} progress={progres} onOpen={setKegiatan} />
          </Peta>
          {batasUnit && units.length > batasUnit && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-[#FFF7E0] p-4 text-center text-sm font-bold text-[#854209]">
              <p>{t.cobaBanner(units.length - batasUnit)}</p>
              <button type="button" className="rounded-xl bg-amber-300 px-4 py-2 font-black" onClick={onLangganan}>{t.jalurBerlangganan}</button>
            </div>
          )}
          {!batasUnit && units.every((u) => lulus(u, j)) && (
            <p className="mt-5 rounded-2xl bg-[#FFF7E0] p-4 text-center font-semibold text-[#92400E]">{t.jalurTamat}</p>
          )}
          {mapel === "mtk" && (
            <section ref={campuran} className="mt-5 scroll-mt-3">
              <Lipat awal={practiceStart && settings.mode !== "paket"} judul={tr("Latihan campuran", "Mixed practice", "綜合練習")}
                keterangan={tr("Soal acak dari semua topik, simulasi waktu, dan ulangi yang salah.", "Random questions from every topic, timed runs and retries.", "所有主題的隨機題、計時挑戰，以及重做錯題。")}>
                <MathPractice kelas={kelas} sets={false} trial={!!batasUnit} progres={progres} awal={settings}
                  onMulai={batasUnit ? () => onLangganan?.() : onPractice} onMasukan={onFeedback} />
              </Lipat>
            </section>
          )}
        </>
      )}

      <ActivityDialog key={kelas} subject={mapel} activity={kegiatan} onClose={() => setKegiatan(null)} grade={kelas} progress={progres} update={ubah} limit={batasUnit} onJawab={onJawabKebun} />
      </>}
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
}

export function TombolTebal({
  warna = "biru",
  varian,
  className = "",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { warna?: "biru" | "hijau" | "merah"; varian?: "garis" }) {
  const g = varian === "garis" ? "border-2 border-[#CBD5E1] bg-white !text-[#2563EB] shadow-[0_4px_0_#CBD5E1] hover:bg-[#F8FAFC]" : {
    biru: "bg-[#2563EB] shadow-[0_5px_0_#1E40AF] hover:bg-[#1D4ED8]",
    hijau: "border-2 border-[#91D9B1] bg-benar shadow-[0_5px_0_#052E1E] hover:bg-[#0C5034]",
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
