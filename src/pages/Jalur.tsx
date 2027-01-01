import { useResource } from "../lib/loading";
import { LoadPanel, loadScreen } from "../components/Recovery";
import Activities, { ActivityDialog, type Kegiatan } from "../components/Activities";
import Misi from "../components/Misi";
import { catatMisi, sisaMadu, type Tugas } from "../lib/misi";
import { playEffect } from "../components/AnswerSound";
import { MaduMasuk, Percikan, PenyediaGame, type DuniaGame } from "../components/Permainan";
import RuangMain from "../components/RuangMain";
import { SoundButton } from "../components/SoundPanel";
import type { ModeMandarin } from "../components/KelasMandarin";
import MandarinVoice from "../components/MandarinVoice";
import { useCallback, useEffect, useMemo, useRef, useState, type ButtonHTMLAttributes } from "react";
import Dialog from "../components/Dialog";
import Peta from "../components/Peta";
import { IkonApi, IkonHati, IkonMadu } from "../components/Lebah";
import { muatSoal } from "../data/bank";
import { useBahasa } from "../i18n";
import {
  MADU,
  gradeOneMathOrder,
  hariTampil,
  idCerita,
  idTulis,
  jalurDari,
  lulus,
  pilihSoal,
  semuaSoal,
  selesaikanSimpul,
  simpulKini,
  statusSimpul,
  sisaMsHati,
  soalLatihanHati,
  soalUjian,
  susunJalur,
  ubahJalur,
  type Simpul,
  type Unit,
} from "../lib/jalur";
import Lipat from "../components/Lipat";
import { bisaDengarMandarin } from "../components/Suara";
import { translate } from "../lib/bibi";
import MathPractice from "./Beranda";
import { RUMPUN, SAINS, isSains, rumpunDari, type Rumpun } from "../lib/mapel";
import { heartKey, restoreDraft } from "../lib/lessonDraft";
import type { Huruf, Kelas, LessonDraft, Mapel, Progres, Sains, Soal, PengaturanSesi } from "../types";

const KelasMandarin = loadScreen(() => import("../components/KelasMandarin"));
const EnglishGames = loadScreen(() => import("../components/EnglishGames"));
const MandarinGames = loadScreen(() => import("../components/MandarinGames"));

export interface SesiJalur {
  jenis: "pelajaran" | "ujian" | "hati" | "review";
  kelas: Kelas;
  soal: Soal[];
  /** Soal Mandarin lain di topik ini, untuk mengulang kata yang salah dengan soal berbeda. */
  cadangan?: Soal[];
  simpulId?: string;
  draft?: LessonDraft;
  refill?: { draft: LessonDraft; soal: Soal[] };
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
  progres,
  kelasAwal,
  practiceStart, settings, onPractice, onFeedback, startPickedLesson, onPickHandled,
  storageKey,
  ubah,
  onMulai,
  bukaCerita, onCeritaTerbuka,
  batasUnit,
  onLangganan,
  onJawabKebun,
}: {
  progres: Progres;
  kelasAwal: Kelas;
  practiceStart:boolean;
  startPickedLesson: boolean;
  onPickHandled: () => void;
  settings:PengaturanSesi;
  onPractice:(s:PengaturanSesi)=>void;
  onFeedback?:()=>void;
  storageKey: string;
  ubah: (fn: (p: Progres) => Progres) => void;
  onMulai: (s: SesiJalur) => void;
  /** id topik yang ceritanya langsung dibuka, setelah ujiannya lulus */
  bukaCerita?: string;
  onCeritaTerbuka: () => void;
  /** mode coba gratis: hanya topik sampai nomor ini yang terbuka */
  batasUnit?: number;
  onLangganan?: () => void;
  /** jawaban Kebun Harian untuk dashboard guru */
  onJawabKebun?: (soal: Soal, pilihan: Huruf, benar: boolean) => void;
}) {
  const { t, bahasa } = useBahasa();
  const tr = translate(bahasa);
  const j = jalurDari(progres);
  const order = gradeOneMathOrder(progres);
  useEffect(() => {
    if (!progres.gradeOneMathOrder) ubah(p => ({ ...p, gradeOneMathOrder: gradeOneMathOrder(p) }));
  }, [progres.gradeOneMathOrder, ubah]);
  const returnToSets = practiceStart && (settings.fromSets || !!settings.paket);
  const [linkToSets] = useState(() => !startPickedLesson && new URLSearchParams(window.location.search).get("section") === "sets");
  const [linkedPack] = useState(() => linkToSets ? new URLSearchParams(window.location.search).get("pack") : null);
  const [kelas, setKelas] = useState<Kelas>(() => {
    const requested = linkToSets ? new URLSearchParams(window.location.search).get("grade") : null;
    return KELAS.find(k => String(k) === requested) ?? j.kelas ?? kelasAwal;
  });
  useEffect(() => {
    if (!linkToSets) return;
    const url = new URL(window.location.href);
    const grade = KELAS.find(k => String(k) === url.searchParams.get("grade"));
    if (grade) ubah(p => ubahJalur(p, current => ({...current, kelas:grade})));
    for (const key of ["section", "start", "grade", "pack"]) url.searchParams.delete(key);
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }, [linkToSets, ubah]);
  const [mapel, setMapel] = useState<Mapel>(practiceStart || linkToSets ? "mtk" : j.mapel ?? "mtk");
  const [mode, setMode] = useState<ModeMandarin | "map" | "sets" | "games">(returnToSets || linkToSets ? "sets" : "map");
  const [sainsKini, setSainsKini] = useState<Sains>(isSains(j.mapel) ? j.mapel : "bio");
  const loadUnits = useCallback(async () => {
    const bank = await muatSoal(kelas, mapel);
    const path = susunJalur(kelas, bank, order);
    if (!path.length) throw new Error("Empty course");
    return path;
  }, [kelas, mapel, order]);
  const { value: units, error: pathError, retry: retryPath } = useResource(loadUnits);
  const [hatiHabis, setHatiHabis] = useState(false);
  const [kegiatan, setKegiatan] = useState<Kegiatan | null>(null);
  /** honey before the chest was opened, while its window is up */
  const [peti, setPeti] = useState<number | null>(null);
  const [unitGame, setUnitGame] = useState<Unit>();

  // Kembali dari latihan campuran: buka lagi bagian itu di bawah peta.
  const campuran = useRef<HTMLElement>(null);
  const keCampuran = useRef(practiceStart && !returnToSets);
  useEffect(() => {
    if (!units || !keCampuran.current) return;
    keCampuran.current = false;
    campuran.current?.scrollIntoView({ block: "start" });
  }, [units]);

  const gantiKelas = (k: Kelas) => {
    if (k === kelas) return;
    if (startPickedLesson) onPickHandled();
    setKelas(k);
    ubah((p) => ubahJalur(p, (x) => ({ ...x, kelas: k })));
  };

  const gantiMapel = (m: Mapel) => {
    if (m === mapel) return;
    if (startPickedLesson) onPickHandled();
    setMapel(m);
    if (isSains(m)) setSainsKini(m);
    setMode(mode === "games" ? "games" : "map");
    ubah((p) => ubahJalur(p, (x) => ({ ...x, mapel: m })));
  };

  const sains = isSains(mapel);
  const hari = hariTampil(j);
  const menitHati = Math.ceil(sisaMsHati(j) / 60000);

  const mulai = (u: Unit, s: Simpul) => {
    if (s.jenis === "peti") {
      if (j.selesai[s.id]) return;
      ubah((p) => ubahJalur(p, x => x.selesai[s.id] ? x : selesaikanSimpul(x, s.id, MADU.peti)));
      playEffect("correct");
      setPeti(sisaMadu(progres));
      return;
    }
    const saved = restoreDraft(progres.lessonDrafts?.[s.id], s.soal);
    if (!saved?.draft.finish && kelas > 2 && j.hati <= 0) return setHatiHabis(true);
    const suara = bisaDengarMandarin();
    const bisa = (q: Soal) => q.pola !== "dengar" || suara;
    onMulai({
      jenis: s.jenis === "ujian" ? "ujian" : "pelajaran",
      kelas,
      soal: saved?.soal ?? (s.jenis === "ujian" ? soalUjian(u, progres) : mapel === "zh" ? pilihSoal(s.soal.filter(bisa), progres) : s.soal),
      cadangan: mapel === "zh" ? semuaSoal(u) : undefined,
      draft: saved?.draft,
      refill,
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

  const openUnits = units?.slice(0, batasUnit) ?? [];
  const currentId = simpulKini(openUnits, j);
  // A replay or a topic test can be in progress even when it isn't the next unlocked step.
  const drafts = progres.lessonDrafts;
  const recent = drafts && openUnits.flatMap(u => u.simpul.filter(s => s.jenis !== "peti" && drafts[s.id]
    && statusSimpul(u, s, j, currentId) !== "terkunci" && restoreDraft(drafts[s.id], s.soal)))
    .sort((a, b) => drafts[b.id].updatedAt - drafts[a.id].updatedAt)[0];
  const latest = recent && drafts?.[recent.id];
  const hearts = drafts?.[heartKey(kelas, mapel)];
  const refill = hearts && restoreDraft(hearts, openUnits.flatMap(semuaSoal));
  const resumeHearts = refill && (!latest || hearts.updatedAt > latest.updatedAt);
  const nextDraft = resumeHearts ? hearts : latest;
  const nextId = recent?.id ?? currentId;
  const nextUnit = openUnits.find(u => u.simpul.some(s => s.id === nextId)) ?? openUnits[openUnits.length - 1];
  const nextStep = nextUnit?.simpul.find(s => s.id === nextId) ?? nextUnit?.simpul[0];
  const resume = () => {
    if (resumeHearts) return latihanHati();
    if (nextUnit && nextStep) mulai(nextUnit, nextStep);
  };

  const buka = useCallback((k: Kegiatan, unit?: Unit) => {
    if (k === "hub") {
      setKegiatan(null);
      setMode("games");
      return;
    }
    setUnitGame(unit);
    setKegiatan(k);
  }, []);
  const unitMain = unitGame && units?.includes(unitGame) ? unitGame : nextUnit;
  const dunia = useMemo<DuniaGame>(() => ({
    progress: progres, update: ubah, grade: kelas, subject: mapel, unit: unitMain,
    lewat: units && unitMain ? units.slice(0, units.indexOf(unitMain)) : [], onJawab: onJawabKebun, buka,
  }), [progres, ubah, kelas, mapel, unitMain, units, onJawabKebun, buka]);

  const pilihTugas = (tugas: Tugas) => {
    if (tugas === "kebun") return buka("daily");
    if (tugas === "jelajah:percobaan") return buka("lab");
    if (tugas === "jelajah:detektif") return buka("find");
    if (tugas === "jelajah:cerita") return setMode("stories");
    resume();
  };

  const latihanHati = () => {
    if (!units) return;
    setHatiHabis(false);
    onMulai({ jenis: "hati", kelas, draft: refill?.draft, soal: refill?.soal ?? soalLatihanHati(openUnits, j, progres.salahIds, bisaDengarMandarin()) });
  };

  const openedPick = useRef(false);
  useEffect(() => {
    if (!startPickedLesson || openedPick.current || !units?.length) return;
    const first = units[0];
    const step = first.simpul.find(s => s.jenis === "pelajaran");
    if (!step) return;
    openedPick.current = true;
    onPickHandled();
    mulai(first, step);
  }, [startPickedLesson, units, onPickHandled, mulai]);

  return (
    <PenyediaGame value={dunia}>
    <main className="mx-auto w-full max-w-6xl px-3 pb-14 sm:px-6 sm:pb-6">
      {/* Keep the subject buttons under the same fingertip while the question bank loads. */}
      {mode === "map" && !units && !pathError &&
        <div className="my-3 h-[65px] rounded-[18px] bg-slate-100" aria-hidden="true"/>}
      {mode === "map" && nextUnit && nextStep && (
        <button type="button" className="continue-lesson" onClick={resume}>
          <span className="continue-play" aria-hidden="true">▶</span>
          <span>
            <strong>{tr("Lanjutkan", "Continue", "繼續學習")}</strong>
            <small>{resumeHearts ? t.hatiLatihJudul : <>{nextUnit.topik[0][bahasa]} · {nextStep.jenis === "peti" ? t.jalurBukaPeti : nextStep.jenis === "ujian" ? t.jalurUjian : t.jalurPelajaran(nextStep.nomor, nextUnit.simpul.filter(s => s.jenis === "pelajaran").length)}</>}
              {nextDraft && <> · {nextDraft.finish ? tr("Lihat hasil", "View result", "查看結果")
                : nextDraft.turn >= nextDraft.ids.length ? t.pljUlangSoal
                : tr(`Soal ${nextDraft.turn + 1}`, `Question ${nextDraft.turn + 1}`, `第 ${nextDraft.turn + 1} 題`)}</>}
            </small>
          </span>
        </button>
      )}
      <div className="map-toolbar mt-2 sm:mt-4">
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
          <span className="flex items-center gap-1 text-base font-extrabold text-[#EA580C]" title={t.jalurHari}>
            <IkonApi mati={!hari} className="h-6 w-6" />
            <span className={hari ? "" : "text-[#94A3B8]"}>{hari}</span>
            <span className="sr-only">{t.jalurHari}</span>
          </span>
          <span className="flex items-center gap-1 text-base font-extrabold text-[#B7791F]" title={t.jalurMadu}>
            <IkonMadu className="h-6 w-6" />
            {sisaMadu(progres)}
            <span className="sr-only">{t.jalurMadu}</span>
          </span>
          {kelas > 2 && <button
            type="button"
            disabled={j.hati >= 5}
            onClick={() => setHatiHabis(true)}
            className="flex items-center gap-1 text-base font-extrabold text-[#E11D48]"
            title={j.hati >= 5 ? t.hatiPenuh : t.hatiTunggu(menitHati)}
          >
            <IkonHati kosong={j.hati <= 0} className="h-6 w-6" />
            {j.hati}
            <span className="sr-only">{t.jalurHati}</span>
          </button>}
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
      {sains && (
        <div className="chinese-tabs math-tabs" role="group" aria-label={t.mapelTab.sains}>
          {(["map","games"] as const).map((id,i)=>
            <button type="button" key={id} aria-pressed={mode===id} onClick={()=>setMode(id)}>
              {[t.mandarinTabs[0],t.permainan][i]}
            </button>)}
        </div>
      )}
      {mapel==="mtk" && (
        <div className="chinese-tabs math-tabs" role="group" aria-label={t.mapelTab.mtk}>
          {(["map","games","sets"] as const).map((id,i)=>
            <button type="button" key={id} aria-pressed={mode===id} onClick={()=>setMode(id)}>
              {[t.mandarinTabs[0],t.permainan,t.paketJudul][i]}
            </button>)}
        </div>
      )}
      {mapel==="mtk" && mode==="sets" &&
        <MathPractice kelas={kelas} onGrade={gantiKelas} sets trial={!!batasUnit} progres={progres}
          awal={linkedPack ? { ...settings, kelas, paket:linkedPack } : settings}
          onMulai={batasUnit ? ()=>onLangganan?.() : onPractice} onMasukan={onFeedback} />}
      {mapel === "zh" && (
        <div className="chinese-tools">
          <div className="chinese-tabs" role="group" aria-label={t.mapelZh}>
            {(["map","games","stories","tocfl"] as const).map((id,i) => (
              <button key={id} aria-pressed={mode===id} onClick={() => setMode(id)}>
                {id === "games" ? t.permainan : t.mandarinTabs[i ? i - 1 : 0]}
              </button>
            ))}
          </div>
          {mode==="map" && <MandarinVoice />}
        </div>
      )}
      {mapel==="eng" && (
        <div className="chinese-tabs english-tabs" role="group" aria-label={t.mapelTab.eng}>
          {(["map", "games", "stories"] as const).map((id, i) => (
            <button key={id} aria-pressed={mode === id} onClick={() => setMode(id)}>
              {[t.mandarinTabs[0], t.permainan, t.mandarinTabs[1]][i]}
            </button>
          ))}
        </div>
      )}
      {mode === "games" && (units || !pathError ? <RuangMain>
        {mapel === "eng" && <EnglishGames key={"english-games-" + kelas} trial={!!batasUnit} onSubscribe={onLangganan} />}
        {mapel === "zh" && <MandarinGames key={"mandarin-games-" + kelas} grade={kelas} completed={progres.mandarin ?? {}} trial={!!batasUnit}
          sentenceSessions={progres.mandarinSentenceSessions}
          onSubscribe={onLangganan} onComplete={(id, outcomes) => {
            const finishedAt = Date.now();
            ubah(p => ({
              ...p, mandarin:{...p.mandarin,[id]:1}, activities:(p.activities??0)+1,
              ...(outcomes && {mandarinSentenceSessions:{...p.mandarinSentenceSessions,
                [id]:{plays:(p.mandarinSentenceSessions?.[id]?.plays??0)+1,finishedAt,last:outcomes}}}),
            }));
          }} />}
      </RuangMain> : <LoadPanel error={pathError} retry={retryPath} />)}
      {((mapel === "eng" && mode === "stories") ||
        (mapel === "zh" && (mode === "stories" || mode === "tocfl"))) && (
        <KelasMandarin key={mapel+mode} mode={mode} english={mapel==="eng"} storageKey={storageKey}
            completed={(mapel==="eng"?progres.englishMedia:progres.mandarin) ?? {}}
            trial={!!batasUnit} onLangganan={onLangganan}
            finish={(id) => ubah((p) => {
              const field=mapel==="eng"?"englishMedia":"mandarin";
              const n = {...p,[field]:{...p[field],[id]:1}};
              // Only a finished story ticks "Cerita"; videos and tests are something else.
              return id.startsWith("stories") ? catatMisi(n, "jelajah:cerita") : {...n, activities:(p.activities??0)+1};
            })} />
      )}
      {mode === "map" && !units && <LoadPanel error={pathError} retry={retryPath} />}

      {mode === "map" && units && units.length > 0 && (
        <>
          <Peta key={mapel + kelas} onGame={buka} units={units} j={j} batasUnit={batasUnit} onMulai={mulai} onLangganan={onLangganan}
            bukaCerita={bukaCerita} onCeritaTerbuka={onCeritaTerbuka}
            onCerita={u => ubah(p => catatMisi(ubahJalur(p, x =>
              selesaikanSimpul(x, idCerita(u), x.selesai[idCerita(u)] ? 0 : MADU.cerita)), "jelajah:cerita"))}
            onTulis={u => ubah(p => ({
              ...ubahJalur(p, x => selesaikanSimpul(x, idTulis(u), x.selesai[idTulis(u)] ? 0 : MADU.tulis)),
              activities: (p.activities ?? 0) + 1,
            }))}
            stars={progres.theoryStars ?? {}} watched={progres.filmsWatched ?? {}} explored={progres.theoryRead ?? {}}
            mark={(id,kind)=>ubah(p=>p[kind]?.[id]?p:{
              ...p,[kind]:{...p[kind],[id]:true},activities:(p.activities??0)+1,
            })}>
            <Activities subject={mapel} progress={progres} onOpen={buka} />
          </Peta>
          {sains && <p className="mt-3 text-center text-sm font-bold text-emerald-800">
            {{id: `Ada ${units.length} topik di jalur ini. Kebun sains Bibi masih tumbuh!`,
              en: `This path has ${units.length} topics. Bibi’s science garden is still growing!`,
              zh: `這條路線有 ${units.length} 個主題。比比的科學花園還在成長！`}[bahasa]}
          </p>}
          <Misi progress={progres} grade={kelas} subject={mapel} update={ubah} onPilih={pilihTugas} onMain={() => buka("fly")} />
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
              <Lipat awal={practiceStart && !returnToSets} judul={tr("Latihan campuran", "Mixed practice", "綜合練習")}
                keterangan={tr("Soal acak dari semua topik, simulasi waktu, dan ulangi yang salah.", "Random questions from every topic, timed runs and retries.", "所有主題的隨機題、計時挑戰，以及重做錯題。")}>
                <MathPractice kelas={kelas} onGrade={gantiKelas} sets={false} trial={!!batasUnit} progres={progres} awal={settings}
                  onMulai={batasUnit ? () => onLangganan?.() : onPractice} onMasukan={onFeedback} />
              </Lipat>
            </section>
          )}
        </>
      )}

      <ActivityDialog key={kelas} activity={kegiatan} onClose={() => { setKegiatan(null); setUnitGame(undefined); }} limit={batasUnit} />
      {peti !== null && (
        <Dialog judul={tr("Peti madu terbuka!", "Honey chest open!", "蜂蜜寶箱打開了！")} onTutup={() => setPeti(null)}>
          <div className="relative mt-2">
            <MaduMasuk sebelum={peti} sesudah={peti + MADU.peti} dapat={MADU.peti} />
            <Percikan />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-redup">{tr("Pakai madumu untuk kendaraan baru Bibi, atau lanjut ke pelajaran berikutnya.", "Spend your honey on a new ride for Bibi, or go on to the next lesson.", "可以用蜂蜜換 Bibi 的新坐騎，或繼續下一課。")}</p>
          <div className="mt-5 grid gap-2.5">
            <TombolTebal onClick={() => setPeti(null)}>{tr("Lanjut", "Continue", "繼續")}</TombolTebal>
            <button type="button" className="min-h-11 rounded-2xl font-extrabold text-[#2563EB]" onClick={() => { setPeti(null); buka("fly"); }}>{tr("Terbang ke Bulan", "Fly to the Moon", "飛向月球")}</button>
          </div>
        </Dialog>
      )}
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
    </PenyediaGame>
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
