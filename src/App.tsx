import { AppBoundary, LoadPanel, loadScreen } from "./components/Recovery";
import { useDialogBuka } from "./lib/dialog";
import SoundPanel from "./components/SoundPanel";
import ShareAchievement from "./components/ShareAchievement";
import { translate } from "./lib/bibi";
import { copyCurrentWeek, recordMiss, resetWeek } from "./lib/weeklyReport";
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
import { AKUN_AKTIF, AkunError, ambilProgresAkun, cekGuru, keluar, kirimJawaban, muatSesi, simpanProgresAkun, type Sesi } from "./lib/akun";
import { periksaBadge, type Badge } from "./lib/badge";
import { PenyediaBahasa, useBahasa } from "./i18n";
import { resetPractice } from "./lib/practice";
import { gradeOneMathOrder, ubahJalur } from "./lib/jalur";
import { muatProgres, progresBaru, simpanProgres } from "./lib/progres";
import { adaYangBelumTerkirim, gabungProgres } from "./lib/gabung";
import { parentCopy, localeForPath } from "./publicPages/copy";
import { Privacy, privacyHref } from "./publicPages/PublicPages";
import type { PengaturanSesi, Progres, Soal } from "./types";

const ExamCenter = loadScreen(() => import("./components/EnglishExam"));

type Halaman = "belajar" | "pelajaran" | "latihan" | "ujian" | "statistik" | "guru" | "profil";

export default function App() {
  useTapSounds();
  if (/\/privacy\/(?:index\.html)?$/.test(window.location.pathname)) return <Privacy language={localeForPath(window.location.pathname)} />;
  return (
    <PenyediaBahasa>
      <Gerbang />
    </PenyediaBahasa>
  );
}

const banyakKerja = (p: Progres) => (p.totalDijawab ?? 0) + (p.totalDilewati ?? 0) + (p.activities ?? 0) + Object.keys(p.mandarin ?? {}).length;
// Older saves did not count all learning activities in the headline totals.
const hasLearning = (p: Progres | null) => !!p && (banyakKerja(p) > 0 || !!p.riwayat?.length || !!p.salahIds?.length ||
  !!p.skor || !!p.jalur?.madu || !!p.rumah?.punya?.length || [p.jalur?.selesai, p.englishMedia, p.badge, p.daily,
    p.theoryRead, p.theoryStars, p.filmsWatched, p.discoveries, p.review].some(items => Object.keys(items ?? {}).length > 0));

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
    /* mode privat */
  }
};

/** Bila fitur akun aktif, murid harus masuk (atau daftar) dulu sebelum berlatih. */
function Gerbang() {
  const { t, bahasa } = useBahasa();
  const tr = translate(bahasa);
  const [sesi, setSesi] = useState<Sesi | null>(muatSesi);
  const [awal, setAwal] = useState<Progres | null>(null);
  const [coba, setCoba] = useState(bacaCoba);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saveInitial, setSaveInitial] = useState(false);
  const [offlineStart, setOfflineStart] = useState(false);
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
    setSaveInitial(false);
    setOfflineStart(false);
  }, []);

  // Ambil progres dari server dan satukan dengan yang ada di perangkat ini.
  const muatDariServer = useCallback(async (s: Sesi) => {
    const current = ++request.current;
    const lokal = muatProgres(s.id);
    setLoadFailed(false);
    try {
      const { sesi: segar, progres: server } = await ambilProgresAkun(s);
      if (current !== request.current) return;
      // Nama yang baru saja diisi di "Lengkapi profil" tidak boleh tertimpa.
      setSesi((lama) => (lama && lama.nama ? { ...segar, nama: lama.nama, kelas: lama.kelas } : segar));
      let pakai = server && !hasLearning(lokal) ? { ...lokal, ...server } : lokal;
      if (server && hasLearning(server)) {
        // Pelajaran yang belum sempat terkirim dari perangkat ini digabungkan, bukan ditimpa.
        const akun = { ...progresBaru(), ...server };
        const gabung = hasLearning(lokal);
        pakai = { ...(gabung ? gabungProgres(lokal, akun) : { ...lokal, ...server }), gradeOneMathOrder: gradeOneMathOrder(server) };
        if (gabung && adaYangBelumTerkirim(lokal, akun)) setSaveInitial(true);
      } else if (allowTrial.current && !hasLearning(server) && !hasLearning(lokal)) {
        const trial = muatProgres(AKUN_COBA);
        const source = hasLearning(trial) ? AKUN_COBA : "local";
        const candidate = source === AKUN_COBA ? trial : muatProgres();
        if (hasLearning(candidate)) {
          pakai = candidate;
          copyCurrentWeek(source, s.id);
          setSaveInitial(true);
        }
      }
      setAwal({ ...pakai, gradeOneMathOrder: gradeOneMathOrder(pakai), nama: segar.nama });
    } catch (e) {
      if (current !== request.current) return;
      if (e instanceof AkunError && e.kode === "salahMasuk") {
        leaveAccount(s);
      } else if (hasLearning(lokal)) {
        setOfflineStart(true);
        setAwal({ ...lokal, gradeOneMathOrder: gradeOneMathOrder(lokal), nama: s.nama });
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
        onCoba={grade => {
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
          setAwal((p) => (p ? { ...p, nama: s.nama } : p));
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
  return (
    <Aplikasi
      key={sesi.id}
      sesi={sesi}
      awal={awal}
      saveInitial={saveInitial}
      offlineStart={offlineStart}
      onSesi={setSesi}
      onKeluar={() => leaveAccount(sesi)}
    />
  );
}

function Aplikasi({
  sesi,
  awal,
  saveInitial = false,
  offlineStart = false,
  onSesi,
  onKeluar,
  coba = false,
}: { sesi?: Sesi; awal?: Progres; saveInitial?: boolean; offlineStart?: boolean; onSesi?: (s: Sesi) => void; onKeluar?: () => void; coba?: boolean } = {}) {
  const { t, bahasa } = useBahasa();
  const copy = parentCopy[bahasa];
  const kunciSimpan = sesi?.id ?? (coba ? AKUN_COBA : undefined);
  const learner = kunciSimpan ?? "local";
  const tr = translate(useBahasa().bahasa);
  const [shareTitle, setShareTitle] = useState<string | null>(null);
  const [progres, setProgres] = useState<Progres>(() => awal ?? muatProgres(kunciSimpan));
  const [langganan, setLangganan] = useState(false);
  const [gagalSimpan, setGagalSimpan] = useState(false);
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

  // Simpan setiap perubahan dan periksa badge baru.
  useEffect(() => {
    const { progres: n, baru } = periksaBadge(progres);
    if (baru.length) {
      setProgres(n);
      setBadgeBaru((b) => [...b, ...baru]);
      return;
    }
    simpanProgres(progres, kunciSimpan);
  }, [progres, kunciSimpan]);

  // Progres akun dikirim ke server 1,5 detik setelah perubahan terakhir, dan saat tab ditutup/disembunyikan.
  const sesiRef = useRef(sesi);
  sesiRef.current = sesi;
  const progresRef = useRef(progres);
  progresRef.current = progres;
  const tertunda = useRef(false);
  const verifyBeforeSync = useRef(offlineStart);
  const saving = useRef(false);
  const kirimKeServer = useCallback(() => {
    const s = sesiRef.current;
    if (!s || !tertunda.current || saving.current) return;
    tertunda.current = false;
    saving.current = true;
    const sync = async () => {
      let account = s;
      if (verifyBeforeSync.current) {
        const remote = await ambilProgresAkun(s);
        account = remote.sesi;
        verifyBeforeSync.current = false;
        if (remote.progres && hasLearning(remote.progres)) {
          // Dimulai tanpa internet: akun bisa berisi pelajaran dari perangkat lain, jadi satukan keduanya.
          const akun = { ...progresBaru(), ...remote.progres };
          const order = gradeOneMathOrder(akun);
          setProgres((p) => ({ ...gabungProgres(p, akun), gradeOneMathOrder: order }));
          return simpanProgresAkun(account, { ...gabungProgres(progresRef.current, akun), gradeOneMathOrder: order });
        }
      }
      return simpanProgresAkun(account, progresRef.current);
    };
    sync()
      .then((baru) => {
        saving.current = false;
        setGagalSimpan(false);
        if (baru !== s) onSesi?.(baru);
        if (tertunda.current) kirimKeServer();
      })
      .catch(() => {
        saving.current = false;
        tertunda.current = true;
        setGagalSimpan(true);
      });
  }, [onSesi]);
  const pertama = useRef(!saveInitial);
  useEffect(() => {
    if (!sesi) return;
    if (pertama.current) {
      pertama.current = false;
      return;
    }
    tertunda.current = true;
    const id = setTimeout(kirimKeServer, 1500);
    return () => clearTimeout(id);
  }, [progres, sesi, kirimKeServer]);
  useEffect(() => {
    if (!sesi) return;
    const sembunyi = () => document.visibilityState === "hidden" && kirimKeServer();
    document.addEventListener("visibilitychange", sembunyi);
    window.addEventListener("online", kirimKeServer);
    window.addEventListener("pagehide", kirimKeServer);
    return () => {
      document.removeEventListener("visibilitychange", sembunyi);
      window.removeEventListener("online", kirimKeServer);
      window.removeEventListener("pagehide", kirimKeServer);
    };
  }, [sesi, kirimKeServer]);

  useEffect(() => {
    if (!badgeBaru.length || dialogBuka) return;
    const t = setTimeout(() => setBadgeBaru((b) => b.slice(1)), 10000);
    return () => clearTimeout(t);
  }, [badgeBaru, dialogBuka]);

  const pindah = (h: Halaman, practice=false) => {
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
    kirimKeServer();
    onKeluar?.();
  };
  const subject = halaman === "pelajaran" ? sesiJalur?.soal[0]?.mapel : halaman === "belajar" ? progres.jalur?.mapel : halaman === "ujian" ? "eng" : undefined;
  const sedangLatihan = halaman === "latihan" || halaman === "pelajaran";
  const compactHeader = !!sesi || !!coba || sedangLatihan;
  // Setiap jawaban murid yang masuk dengan akun dicatat untuk dashboard guru.
  const recordAnswer = (mode: string) => (soal: Soal, pilihan: string, benar: boolean) => {
    recordMiss(learner, soal, benar);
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
  const mulai = (s: PengaturanSesi) => {
    setPengaturan(s);
    setKunciSesi((k) => k + 1);
    pindah("latihan");
  };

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
      {gagalSimpan && <p className="bg-[#FEF3C7] px-4 py-2 text-center text-sm font-semibold text-[#92400E]">{t.akunGagalSimpan}</p>}
      {halaman === "belajar" && <Jalur bukaCerita={bukaCerita} onCeritaTerbuka={() => setBukaCerita(undefined)} practiceStart={practiceStart} settings={pengaturan} onPractice={mulai}
        onFeedback={sesi ? () => setMasukan({}) : undefined} storageKey={learner} progres={progres} kelasAwal={sesi?.kelas ?? pengaturan.kelas} ubah={ubah} onMulai={mulaiJalur} batasUnit={coba ? 1 : undefined} onLangganan={() => setLangganan(true)} onJawabKebun={recordAnswer("jalur")} />}
      {halaman === "pelajaran" && sesiJalur && (
        <Pelajaran key={kunciSesi} learner={learner} onShare={setShareTitle} sesi={sesiJalur} progres={progres} ubah={ubah} onKeluar={() => pindah("belajar")} onCerita={(id) => { setBukaCerita(id); pindah("belajar"); }} onMulai={mulaiJalur} onJawab={recordAnswer("jalur")} />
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
          onUlang={() => mulai(pengaturan.mode === "ulang" ? { ...pengaturan, mode: "latihan" } : pengaturan)}
          onPengaturan={mulai}
          keBeranda={() => pindah("belajar",true)}
          keStatistik={() => pindah("statistik")}
          onLaporkan={sesi ? (soalId) => setMasukan({ soalId }) : undefined}
          onJawab={recordAnswer(pengaturan.mode)}
        />
      )}
      {halaman === "guru" && guru && sesi && <Guru sesi={sesi} onSesi={(s) => onSesi?.(s)} />}
      {halaman === "statistik" && <Statistik learner={learner} onShare={setShareTitle} progres={progres} onReset={() => { resetPractice(learner); resetWeek(learner); setProgres(progresBaru(progres.nama)); }} keBeranda={() => pindah("belajar")} />}

      {!sedangLatihan && <MenuBawah aktif={halaman as TujuanMenu} guru={guru} coba={coba} onPilih={pilihMenu} />}

      {halaman !== "pelajaran" && <footer className={`px-4 pt-4 text-center text-xs text-redup ${sedangLatihan ? "pb-10" : "pb-28 sm:pb-10"}`}>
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
