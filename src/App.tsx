import { AppBoundary, LoadPanel, loadScreen } from "./components/Recovery";
import { useDialogBuka } from "./lib/dialog";
import SoundPanel from "./components/SoundPanel";
import ShareAchievement from "./components/ShareAchievement";
import { translate } from "./lib/bibi";
import { copyCurrentWeek, recordMiss } from "./lib/weeklyReport";
import { isSains } from "./lib/mapel";
import { useCallback, useEffect, useRef, useState } from "react";
import Navbar from "./components/Navbar";
import InstallApp from "./components/InstallApp";
import type { ExamSection } from "./components/EnglishExam";
import { useTapSounds } from "./components/AnswerSound";
import LanguagePicker from "./components/LanguagePicker";
import Logo from "./components/Logo";
import IkonBadge from "./components/IkonBadge";
import Latihan from "./pages/Latihan";
import Statistik from "./pages/Statistik";
import Masuk, { LengkapiProfil } from "./pages/Masuk";
import Masukan from "./components/Masukan";
import Guru from "./pages/Guru";
import Profil from "./pages/Profil";
import Jalur, { type SesiJalur } from "./pages/Jalur";
import Pelajaran from "./pages/Pelajaran";
import MenuBawah, { type TujuanMenu } from "./components/MenuBawah";
import Langganan from "./components/Langganan";
import { AKUN_AKTIF, AkunError, ambilProgresAkun, cekGuru, keluar, kirimJawaban, muatSesi, pendingAnswers, type Sesi } from "./lib/akun";
import { periksaBadge, type Badge } from "./lib/badge";
import { PenyediaBahasa, useBahasa } from "./i18n";
import { accountProgress, backupProgress, chooseSave, forgetDevice, hasLearning, readBackup, replacePractice, type AccountStart } from "./lib/accountProgress";
import { useProgressSync } from "./lib/useProgressSync";
import { ProgressChoice, StorageNotice } from "./components/ProgressChoices";
import { reportStorageFailure } from "./lib/storageHealth";
import type { ProgressAction } from "./components/ProgressControls";
import { ubahJalur } from "./lib/jalur";
import { muatProgres, progresBaru, readSave, simpanProgres } from "./lib/progres";
import { parentCopy, localeForPath } from "./publicPages/copy";
import { Privacy, privacyHref } from "./publicPages/PublicPages";
import { readTrialRequest, type TrialSubject } from "./publicPages/trial";
import type { Kelas, PengaturanSesi, Progres, Soal } from "./types";

const ExamCenter = loadScreen(() => import("./components/EnglishExam"));

type Halaman = "belajar" | "pelajaran" | "latihan" | "ujian" | "statistik" | "guru" | "profil";

export default function App() {
  useTapSounds();
  if (/\/privacy\/(?:index\.html)?$/.test(window.location.pathname)) return <Privacy language={localeForPath(window.location.pathname)} />;
  return (
    <PenyediaBahasa>
      <StorageNotice />
      <Gerbang />
    </PenyediaBahasa>
  );
}

// Mode coba gratis: tanpa akun, hanya Topik 1 di setiap kelas yang terbuka.
const KUNCI_COBA = "kms-coba";
const AKUN_COBA = "coba";
const bacaCoba = () => {
  try {
    return localStorage.getItem(KUNCI_COBA) === "1";
  } catch {
    return false;
  }
};
const tulisCoba = (ya: boolean) => {
  try {
    if (ya) localStorage.setItem(KUNCI_COBA, "1");
    else localStorage.removeItem(KUNCI_COBA);
  } catch {
    reportStorageFailure();
  }
};

/** Bila fitur akun aktif, murid harus masuk (atau daftar) dulu sebelum berlatih. */
type TrialPick = { grade: Kelas; subject: TrialSubject };

function Gerbang() {
  const { t, bahasa } = useBahasa();
  const tr = translate(bahasa);
  const [sesi, setSesi] = useState<Sesi | null>(muatSesi);
  const [awal, setAwal] = useState<AccountStart | null>(null);
  const [guest, setGuest] = useState<{ source: string; progress: Progres } | null>(null);
  const [coba, setCoba] = useState(bacaCoba);
  const [trialPick, setTrialPick] = useState<TrialPick | undefined>(() => {
    const intent = readTrialRequest(window.location.search);
    return intent?.grade && intent.subject ? { grade: intent.grade, subject: intent.subject } : undefined;
  });
  useEffect(() => {
    if (!coba || !trialPick) return;
    const url = new URL(window.location.href);
    if (!readTrialRequest(url.search)) return;
    for (const key of ["start", "grade", "subject"]) url.searchParams.delete(key);
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }, [coba, trialPick]);
  const [loadFailed, setLoadFailed] = useState(false);
  const request = useRef(0);
  const allowTrial = useRef(false);
  const sudahCek = useRef(false);

  const leaveAccount = useCallback((s: Sesi) => {
    request.current++;
    allowTrial.current = false;
    sudahCek.current = false;
    keluar(s);
    setSesi(null);
    setAwal(null);
    setLoadFailed(false);
    setGuest(null);
  }, []);

  // When another tab signs out or changes learners, stop showing the old account here.
  useEffect(() => {
    const changed = (e: StorageEvent) => {
      if ((!e.key || e.key === "kms-sesi") && (muatSesi()?.id ?? null) !== (sesi?.id ?? null)) {
        request.current++;
        window.location.reload();
      }
    };
    window.addEventListener("storage", changed);
    return () => window.removeEventListener("storage", changed);
  }, [sesi?.id]);

  // Compare the last synced revision before exposing a learner’s progress.
  const muatDariServer = useCallback(async (s: Sesi) => {
    const current = ++request.current;
    const lokal = readSave(s.id);
    setLoadFailed(false);
    try {
      const remote = await ambilProgresAkun(s);
      const segar = remote.sesi;
      if (current !== request.current) return;
      // Nama yang baru saja diisi di "Lengkapi profil" tidak boleh tertimpa.
      setSesi((lama) => (lama && lama.nama ? { ...segar, nama: lama.nama, kelas: lama.kelas } : segar));
      const choice = chooseSave(lokal, remote, segar.nama);
      if (allowTrial.current && !choice.conflict && !hasLearning(remote.progres) && !hasLearning(lokal.progress) && !readBackup(s.id) && !readBackup(s.id, true)) {
        const trial = muatProgres(AKUN_COBA);
        const source = hasLearning(trial) ? AKUN_COBA : "local";
        const progress = source === AKUN_COBA ? trial : muatProgres();
        if (hasLearning(progress)) setGuest({ source, progress });
      }
      setAwal(choice);
    } catch (e) {
      if (current !== request.current) return;
      if (e instanceof AkunError && e.kode === "salahMasuk") {
        leaveAccount(s);
      } else if (hasLearning(lokal.progress) || lokal.sync) {
        setAwal({ progress: accountProgress(lokal.progress, s.nama), offline: true, sync: lokal.sync ?? { dirty: true } });
      } else {
        setLoadFailed(true);
      }
    }
  }, [leaveAccount]);

  // Sudah masuk dari kunjungan sebelumnya: tunggu progres dari server dulu.
  useEffect(() => {
    if (sudahCek.current || !sesi || awal) return;
    sudahCek.current = true;
    muatDariServer(sesi);
  }, [sesi, awal, muatDariServer]);
  const retryAccount = () => { if (sesi) void muatDariServer(sesi); };

  if (!AKUN_AKTIF) return <Aplikasi />;
  if (!sesi && coba)
    return (
      <Aplikasi
        key={AKUN_COBA}
        trialPick={trialPick}
        coba
        onKeluar={() => {
          tulisCoba(false);
          setCoba(false);
        }}
      />
    );
  if (!sesi)
    return (
      <Masuk
        onCoba={(grade, subject) => {
          setTrialPick(grade && subject ? { grade, subject } : undefined);
          const trialProgress = muatProgres(AKUN_COBA);
          if (grade && grade !== (trialProgress.jalur?.kelas ?? 1)) {
            simpanProgres(ubahJalur(trialProgress, j => ({ ...j, kelas: grade })), AKUN_COBA);
          }
          tulisCoba(true);
          setCoba(true);
        }}
        onMasuk={(s) => {
          sudahCek.current = true;
          allowTrial.current = true;
          tulisCoba(false);
          setCoba(false);
          setSesi(s);
          setAwal(null);
          muatDariServer(s);
        }}
      />
    );
  if (!sesi.nama)
    return (
      <LengkapiProfil
        sesi={sesi}
        onSelesai={(s) => {
          setSesi(s);
          setAwal((p) => (p ? { ...p, progress: { ...p.progress, nama: s.nama } } : p));
        }}
        onKeluar={() => leaveAccount(sesi)}
      />
    );
  if (!awal && loadFailed) return (
    <main className="grid min-h-screen place-content-center gap-4 bg-blue-50 p-6 text-center">
      <div className="mx-auto"><Logo /></div>
      <p role="alert" className="max-w-md font-bold text-tinta">{tr("Bibi belum bisa membuka catatan belajarmu. Cek internetnya dulu, lalu coba lagi, ya.", "Bibi couldn’t load your account progress. Connect to the internet and try again.", "比比暫時無法載入你的帳號進度。請連上網路後再試一次。")}</p>
      <button className="rounded-xl bg-blue-700 px-4 py-3 font-bold text-white" onClick={retryAccount}>{tr("Coba lagi", "Try again", "再試一次")}</button>
      <button className="rounded-xl bg-white px-4 py-3 font-bold text-blue-800" onClick={() => leaveAccount(sesi)}>{tr("Kembali ke beranda", "Back to home", "返回首頁")}</button>
    </main>
  );
  if (!awal) return <LoadPanel label={t.akunMemuat} retry={retryAccount} />;
  if (guest) return <ProgressChoice name={sesi.nama + " (@" + sesi.username + ")"} local={guest.progress}
    leave={() => leaveAccount(sesi)} choose={copy => {
      if (copy) {
        const progress = accountProgress(guest.progress, sesi.nama);
        const sync = { base: awal.sync?.base, dirty: true };
        if (!simpanProgres(progress, sesi.id, sync)) return false;
        copyCurrentWeek(guest.source, sesi.id);
        setAwal({ progress, sync });
      }
      setGuest(null);
      return true;
    }} />;
  return (
    <Aplikasi
      key={sesi.id}
      sesi={sesi}
      awal={awal}
      onSesi={setSesi}
      onKeluar={() => leaveAccount(sesi)}
    />
  );
}

function Aplikasi({
  sesi,
  awal,
  onSesi,
  onKeluar,
  coba = false,
  trialPick,
}: { sesi?: Sesi; awal?: AccountStart; onSesi?: (s: Sesi) => void; onKeluar?: () => void; coba?: boolean; trialPick?: TrialPick } = {}) {
  const { t, bahasa } = useBahasa();
  const copy = parentCopy[bahasa];
  const kunciSimpan = sesi?.id ?? (coba ? AKUN_COBA : undefined);
  const learner = kunciSimpan ?? "local";
  const tr = translate(useBahasa().bahasa);
  const [shareTitle, setShareTitle] = useState<string | null>(null);
  const [progres, setProgres] = useState<Progres>(() => {
    const saved = awal?.progress ?? muatProgres(kunciSimpan);
    return trialPick ? ubahJalur(saved, j => ({ ...j, kelas: trialPick.grade, mapel: trialPick.subject })) : saved;
  });
  const [startPickedLesson, setStartPickedLesson] = useState(!!trialPick);
  const [openWeek, setOpenWeek] = useState(false);
  const [langganan, setLangganan] = useState(false);
  const [masukan, setMasukan] = useState<{ soalId?: string } | null>(null);
  const [halaman, setHalaman] = useState<Halaman>("belajar");
  const [practiceStart,setPracticeStart]=useState(false);
  const [examSection, setExamSection] = useState<ExamSection | null>(null);
  const [sesiJalur, setSesiJalur] = useState<SesiJalur | null>(null);
  /** topik Mandarin yang ceritanya dibuka begitu peta tampil */
  const [bukaCerita, setBukaCerita] = useState<string>();
  // Menu Guru hanya muncul untuk akun yang terdaftar di tabel "guru" di Supabase.
  const [guru, setGuru] = useState(false);
  const idSesi = sesi?.id;
  useEffect(() => {
    if (!sesi) return;
    let batal = false;
    cekGuru(sesi).then((ya) => !batal && setGuru(ya));
    return () => {
      batal = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idSesi]);
  const [pengaturan, setPengaturan] = useState<PengaturanSesi>({ kelas: 1, tingkat: "campuran", mode: "latihan", durasiMenit: 20 });
  const [kunciSesi, setKunciSesi] = useState(0);
  const [badgeBaru, setBadgeBaru] = useState<Badge[]>([]);
  // A new badge waits until the game window is closed, so it never sits behind it.
  const dialogBuka = useDialogBuka(badgeBaru.length > 0);

  const ubah = useCallback((fn: (p: Progres) => Progres) => setProgres(fn), []);
  // Nama di progres selalu mengikuti nama akun.
  useEffect(() => {
    if (sesi?.nama) setProgres((p) => (p.nama === sesi.nama ? p : { ...p, nama: sesi.nama }));
  }, [sesi?.nama]);

  // Periksa badge baru.
  useEffect(() => {
    const { progres: n, baru } = periksaBadge(progres);
    if (baru.length) {
      setProgres(n);
      setBadgeBaru((b) => [...b, ...baru]);
      return;
    }
  }, [progres]);
  const replaceProgress = useCallback((p: Progres) => {
    setBadgeBaru([]);
    setSesiJalur(null);
    setExamSection(null);
    setHalaman("belajar");
    setProgres(p);
    window.scrollTo({ top: 0 });
  }, []);
  const sync = useProgressSync(progres, kunciSimpan, sesi, awal, onSesi, replaceProgress, setProgres);

  const manageProgress = (action: ProgressAction) => {
    if (action === "device") {
      if (!sesi || sync.pending() || pendingAnswers(sesi.id)) {
        void sync.syncNow();
        return "pending";
      }
      if (!forgetDevice(learner)) return "failed";
      onKeluar?.();
      return "done";
    }
    const backup = action === "reset" ? null : readBackup(learner, action === "other");
    if (action !== "reset" && !backup) return "failed";
    const withPractice = !backup || !!backup.records;
    if (!backupProgress(learner, progres, withPractice)) return "failed";
    if (withPractice && !replacePractice(learner, backup?.records)) return "failed";
    const next = backup?.progress ?? progresBaru(progres.nama);
    setBadgeBaru([]);
    setProgres({ ...next, nama: progres.nama, replacedAt: Date.now() });
    return "done";
  };

  useEffect(() => {
    if (!badgeBaru.length || dialogBuka) return;
    const t = setTimeout(() => setBadgeBaru((b) => b.slice(1)), 10000);
    return () => clearTimeout(t);
  }, [badgeBaru, dialogBuka]);

  const pindah = (h: Halaman, practice=false) => {
    setOpenWeek(false);
    setStartPickedLesson(false);
    // Mode coba: latihan bebas dan paket soal hanya untuk pelanggan.
    if (coba && (h === "latihan" || h === "profil")) return setLangganan(true);
    setExamSection(null);
    if(practice) ubah(p=>ubahJalur(p,j=>({...j,mapel:"mtk"})));
    setPracticeStart(practice);
    setHalaman(h);
    window.scrollTo({ top: 0 });
  };
  const bukaMasuk = () => {
    window.history.replaceState(null, "", window.location.pathname + "#login");
    onKeluar?.();
  };
  const pilihMenu = (tujuan: TujuanMenu) => (tujuan === "masuk" ? bukaMasuk() : pindah(tujuan));
  const keluarAkun = () => {
    void sync.syncNow();
    onKeluar?.();
  };
  const subject = halaman === "pelajaran" ? sesiJalur?.soal[0]?.mapel : halaman === "belajar" ? progres.jalur?.mapel : halaman === "ujian" ? "eng" : undefined;
  const sedangLatihan = halaman === "latihan" || halaman === "pelajaran";
  const compactHeader = !!sesi || !!coba || sedangLatihan;
  // Setiap jawaban murid yang masuk dengan akun dicatat untuk dashboard guru.
  const recordAnswer = (mode: string) => (soal: Soal, pilihan: string, benar: boolean) => {
    recordMiss(learner, soal, benar, progres.salahIds.includes(soal.id));
    if (sesi) kirimJawaban(sesi, {
      soal_id: soal.id,
      soal_kelas: soal.kelas,
      paket: soal.paket ?? null,
      topik: soal.topik.id,
      tingkat: soal.tingkat,
      mode,
      pilihan,
      kunci: soal.kunci,
      benar,
      waktu: new Date().toISOString(),
    });
  };
  const mulaiJalur = (s: SesiJalur) => {
    setSesiJalur(s);
    setKunciSesi((k) => k + 1);
    pindah("pelajaran");
  };
  const backToWeek = () => { pindah("statistik"); setOpenWeek(true); };
  const practiseWeek = (questions: Soal[]) => {
    if (questions.length) mulaiJalur({ jenis: "review", kelas: questions[0].kelas, topik: [questions[0].topik], soal: questions });
  };
  const mulai = (s: PengaturanSesi) => {
    setPengaturan(s);
    setKunciSesi((k) => k + 1);
    pindah("latihan");
  };

  if (sync.conflict && sesi) {
    const remote = sync.conflict;
    return <ProgressChoice name={sesi.nama + " (@" + sesi.username + ")"} local={progres}
      cloud={accountProgress(remote.progres, sesi.nama)} leave={keluarAkun}
      choose={keepLocal => sync.accept(remote, keepLocal)} />;
  }

  return (
    <AppBoundary home={halaman === "belajar" ? undefined : () => pindah("belajar")}>
    <div className={`world min-h-screen bg-gradient-to-b from-[#EEF4FF] via-halaman to-[#E6F4FF] font-sans text-tinta ${subject === "zh" ? "chinese" : subject === "eng" ? "english" : isSains(subject) ? "science" : ""}`}>
      <SoundPanel />
      {/* Keep the language switch available when phone navigation moves to the bottom. */}
      {compactHeader && halaman !== "profil" && (
        <header className="mobile-heading flex sm:hidden">
          <Logo />
          <LanguagePicker />
        </header>
      )}
      <div className={compactHeader ? "hidden sm:block" : ""}>
        <Navbar
          nama={progres.nama}
          onNama={(nama) => ubah((p) => ({ ...p, nama }))}
          akun={sesi ? { username: sesi.username, onKeluar: keluarAkun, onMasukan: () => setMasukan({}) } : undefined}
          halaman={halaman === "profil" || sedangLatihan ? "belajar" : halaman}
          onPindah={pindah}
          guru={guru}
          onProfil={() => pindah("profil")}
          onMasuk={coba ? bukaMasuk : undefined}
        />
      </div>
      {sesi && halaman === "profil" && <div className="sm:hidden" style={{ height: "env(safe-area-inset-top, 0px)" }} aria-hidden="true" />}
      {sync.unsaved && <div className="bg-amber-100 px-4 py-2 text-center text-sm font-semibold text-amber-950" role="alert">
        {t.akunGagalSimpan} <button className="ml-1 p-2 font-bold underline" onClick={sync.syncNow}>{t.cobaLagi}</button>
      </div>}
      {halaman === "belajar" && <Jalur startPickedLesson={startPickedLesson} onPickHandled={() => setStartPickedLesson(false)} bukaCerita={bukaCerita} onCeritaTerbuka={() => setBukaCerita(undefined)} practiceStart={practiceStart} settings={pengaturan} onPractice={mulai}
        onFeedback={sesi ? () => setMasukan({}) : undefined} storageKey={learner} progres={progres} kelasAwal={sesi?.kelas ?? pengaturan.kelas} ubah={ubah} onMulai={mulaiJalur} batasUnit={coba ? 1 : undefined} onLangganan={() => setLangganan(true)} onJawabKebun={recordAnswer("jalur")} />}
      {halaman === "pelajaran" && sesiJalur && (
        <Pelajaran onReport={sesi ? (soalId) => setMasukan({ soalId }) : undefined} key={kunciSesi} learner={learner} onShare={setShareTitle} sesi={sesiJalur} progres={progres} ubah={ubah} onKeluar={sesiJalur.jenis === "review" ? backToWeek : () => pindah("belajar")} onCerita={(id) => { setBukaCerita(id); pindah("belajar"); }} onMulai={mulaiJalur} onJawab={recordAnswer(sesiJalur.jenis === "review" ? "ulang" : "jalur")} />
      )}
      {halaman === "ujian" && (
        <ExamCenter key={kunciSimpan} learner={kunciSimpan ?? "local"} trial={coba} subscribe={() => setLangganan(true)}
            active={examSection} onSelect={setExamSection} />
      )}
      {halaman === "profil" && (
        <Profil
          progres={progres}
          akun={sesi ? { username: sesi.username, kelas: sesi.kelas, onKeluar: keluarAkun } : undefined}
          onMasukan={sesi ? () => setMasukan({}) : undefined}
          onGuru={guru ? () => pindah("guru") : undefined}
        />
      )}
      {halaman === "latihan" && (
        <Latihan
          key={kunciSesi}
          pengaturan={pengaturan}
          progres={progres}
          ubah={ubah}
          onUlang={() => mulai(pengaturan.mode === "ulang" ? { ...pengaturan, mode: pengaturan.paket ? "paket" : pengaturan.focus === "osn" ? "osn" : "latihan" } : pengaturan)}
          onPengaturan={mulai}
          keBeranda={() => pindah("belajar",true)}
          keStatistik={() => pindah("statistik")}
          onLaporkan={sesi ? (soalId) => setMasukan({ soalId }) : undefined}
          onJawab={recordAnswer(pengaturan.mode)}
        />
      )}
      {halaman === "guru" && guru && sesi && <Guru sesi={sesi} onSesi={(s) => onSesi?.(s)} />}
      {halaman === "statistik" && <Statistik onPractiseWeek={practiseWeek} openWeek={openWeek} learner={learner} onShare={setShareTitle} progres={progres} username={sesi?.username} onManage={manageProgress} keBeranda={() => pindah("belajar")} />}

      {!sedangLatihan && <MenuBawah aktif={halaman as TujuanMenu} guru={guru} coba={coba} onPilih={pilihMenu} />}

      {halaman !== "pelajaran" && <footer className={`px-4 pt-4 text-center text-xs text-redup ${sedangLatihan ? "pb-10" : "pb-28 sm:pb-10"}`} style={{ marginBottom: "var(--menu-badge-clearance, 0px)" }}>
        <span className="font-semibold text-tinta">Olympic Edu</span> · {halaman === "ujian" ? t.footerUjian : sesi ? copy.accountFooter : copy.guestFooter}
        {" · "}<a className="font-bold underline" href={privacyHref(bahasa)}>{copy.privacy}</a>
        {coba && <InstallApp guest className="mx-auto mt-3 flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-extrabold text-utama shadow-kartu" />}
      </footer>}

      {langganan && (
        <Langganan
          grade={progres.jalur?.kelas ?? sesi?.kelas ?? pengaturan.kelas}
          onTutup={() => setLangganan(false)}
          onMasuk={() => {
            setLangganan(false);
            bukaMasuk();
          }}
        />
      )}

      {masukan && sesi && <Masukan sesi={sesi} soalId={masukan.soalId} halaman={halaman} onTutup={() => setMasukan(null)} />}

      {badgeBaru[0] && !dialogBuka && (
        <div
          className="pointer-events-none fixed right-4 z-40 flex w-[calc(100%-2rem)] max-w-sm items-center gap-3 rounded-2xl bg-gradient-to-br from-[#1E3A8A] via-[#2563EB] to-[#0EA5E9] p-4 text-white shadow-kartu ring-2 ring-[#7DD3FC]"
          style={{ top: "calc(env(safe-area-inset-top, 0px) + 12px)" }}
          role="status"
        >
          <IkonBadge badge={badgeBaru[0]} aktif kecil />
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-sigma">{t.badgeBaru}</p>
            <p className="font-bold">{t.badge[badgeBaru[0].id][0]}</p>
            <p className="text-sm text-white/75">{t.badge[badgeBaru[0].id][1]}</p>
            <button type="button" className="pointer-events-auto mt-1 rounded-lg bg-white px-3 py-1 font-bold text-blue-900"
              onClick={()=>{setShareTitle(t.badge[badgeBaru[0].id][0]); setBadgeBaru(b=>b.slice(1));}}>
              {tr("Bagikan lencana", "Share badge", "分享徽章")}
            </button>
          </div>
        </div>
      )}
      {shareTitle && <ShareAchievement title={shareTitle} onClose={()=>setShareTitle(null)} />}
    </div>
    </AppBoundary>
  );
}
