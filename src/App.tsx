import SoundPanel from "./components/SoundPanel";
import { isSains } from "./lib/mapel";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import Navbar from "./components/Navbar";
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
import { ubahJalur } from "./lib/jalur";
import { muatProgres, progresBaru, simpanProgres } from "./lib/progres";
import { SHEET_URL } from "./lib/kirimHasil";
import type { Huruf, PengaturanSesi, Progres, Soal } from "./types";

const ExamCenter = lazy(() => import("./components/EnglishExam"));

type Halaman = "belajar" | "teori" | "pelajaran" | "latihan" | "ujian" | "statistik" | "guru" | "profil";

export default function App() {
  useTapSounds();
  return (
    <PenyediaBahasa>
      <Gerbang />
    </PenyediaBahasa>
  );
}

const banyakKerja = (p: Progres) => p.totalDijawab + p.totalDilewati + (p.activities ?? 0) + Object.keys(p.mandarin ?? {}).length;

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
  const { t } = useBahasa();
  const [sesi, setSesi] = useState<Sesi | null>(muatSesi);
  const [awal, setAwal] = useState<Progres | null>(null);
  const [coba, setCoba] = useState(bacaCoba);

  // Ambil progres dari server: yang lebih banyak isinya (server atau perangkat ini) dipakai.
  const muatDariServer = useCallback(async (s: Sesi, lokal: Progres) => {
    try {
      const { sesi: segar, progres: server } = await ambilProgresAkun(s);
      // Nama yang baru saja diisi di "Lengkapi profil" tidak boleh tertimpa.
      setSesi((lama) => (lama && lama.nama ? { ...segar, nama: lama.nama, kelas: lama.kelas } : segar));
      const pakai = server && banyakKerja(server) >= banyakKerja(lokal) ? { ...lokal, ...server } : lokal;
      setAwal({ ...pakai, nama: segar.nama });
    } catch (e) {
      if (e instanceof AkunError && e.kode === "salahMasuk") {
        keluar(s);
        setSesi(null);
        setAwal(null);
      } else setAwal({ ...lokal, nama: s.nama }); // tanpa internet: lanjut dengan progres di perangkat
    }
  }, []);

  // Sudah masuk dari kunjungan sebelumnya: tunggu progres dari server dulu.
  const sudahCek = useRef(false);
  useEffect(() => {
    if (sudahCek.current || !sesi || awal) return;
    sudahCek.current = true;
    muatDariServer(sesi, muatProgres(sesi.id));
  }, [sesi, awal, muatDariServer]);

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
        onCoba={() => {
          tulisCoba(true);
          setCoba(true);
        }}
        onMasuk={(s) => {
          sudahCek.current = true;
          tulisCoba(false);
          setCoba(false);
          setSesi(s);
          setAwal(null);
          // Akun baru memakai progres yang sudah ada di perangkat ini, termasuk dari mode coba (jika ada).
          const lokal = muatProgres(s.id);
          const dariCoba = muatProgres(AKUN_COBA);
          muatDariServer(s, banyakKerja(lokal) ? lokal : banyakKerja(dariCoba) ? dariCoba : muatProgres());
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
        onKeluar={() => {
          keluar(sesi);
          sudahCek.current = false;
          setSesi(null);
          setAwal(null);
        }}
      />
    );
  if (!awal)
    return (
      <div className="grid min-h-screen place-items-center bg-gradient-to-br from-[#1E3A8A] via-[#2563EB] to-[#0EA5E9] text-lg font-bold text-white">
        <span>
          <span aria-hidden="true">🐝 </span>
          {t.akunMemuat}
        </span>
      </div>
    );
  return (
    <Aplikasi
      key={sesi.id}
      sesi={sesi}
      awal={awal}
      onSesi={setSesi}
      onKeluar={() => {
        keluar(sesi);
        sudahCek.current = false;
        setSesi(null);
        setAwal(null);
      }}
    />
  );
}

function Aplikasi({
  sesi,
  awal,
  onSesi,
  onKeluar,
  coba = false,
}: { sesi?: Sesi; awal?: Progres; onSesi?: (s: Sesi) => void; onKeluar?: () => void; coba?: boolean } = {}) {
  const { t } = useBahasa();
  const kunciSimpan = sesi?.id ?? (coba ? AKUN_COBA : undefined);
  const [progres, setProgres] = useState<Progres>(() => awal ?? muatProgres(kunciSimpan));
  const [langganan, setLangganan] = useState(false);
  const [gagalSimpan, setGagalSimpan] = useState(false);
  const [masukan, setMasukan] = useState<{ soalId?: string } | null>(null);
  const [halaman, setHalaman] = useState<Halaman>("belajar");
  const [practiceStart,setPracticeStart]=useState(false);
  const [topicLink,setTopicLink]=useState<string>();
  const [examSection, setExamSection] = useState<ExamSection | null>(null);
  const [sesiJalur, setSesiJalur] = useState<SesiJalur | null>(null);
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
  const kirimKeServer = useCallback(() => {
    const s = sesiRef.current;
    if (!s || !tertunda.current) return;
    tertunda.current = false;
    simpanProgresAkun(s, progresRef.current)
      .then((baru) => {
        setGagalSimpan(false);
        if (baru !== s) onSesi?.(baru);
      })
      .catch(() => {
        tertunda.current = true;
        setGagalSimpan(true);
      });
  }, [onSesi]);
  const pertama = useRef(true);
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
    window.addEventListener("pagehide", kirimKeServer);
    return () => {
      document.removeEventListener("visibilitychange", sembunyi);
      window.removeEventListener("pagehide", kirimKeServer);
    };
  }, [sesi, kirimKeServer]);

  useEffect(() => {
    if (!badgeBaru.length) return;
    const t = setTimeout(() => setBadgeBaru((b) => b.slice(1)), 4000);
    return () => clearTimeout(t);
  }, [badgeBaru]);

  const pindah = (h: Halaman, practice=false) => {
    // Mode coba: latihan bebas dan paket soal hanya untuk pelanggan.
    if (coba && (h === "latihan" || h === "profil")) return setLangganan(true);
    setExamSection(null);
    setTopicLink(undefined);
    if(practice) ubah(p=>ubahJalur(p,j=>({...j,mapel:"mtk"})));
    setPracticeStart(practice);
    setHalaman(h);
    window.scrollTo({ top: 0 });
  };
  const pilihMenu = (tujuan: TujuanMenu) => (tujuan === "masuk" ? onKeluar?.() : pindah(tujuan));
  const keluarAkun = () => {
    kirimKeServer();
    onKeluar?.();
  };
  const learning = halaman === "belajar" || halaman === "teori";
  const subject = halaman === "pelajaran" ? sesiJalur?.soal[0]?.mapel : learning ? progres.jalur?.mapel : halaman === "ujian" ? "eng" : undefined;
  const sedangLatihan = halaman === "latihan" || halaman === "pelajaran";
  const compactHeader = !!sesi || !!coba || sedangLatihan || halaman === "teori";
  // Setiap jawaban murid yang masuk dengan akun dicatat untuk dashboard guru.
  const catatUntukGuru = (mode: string) =>
    sesi
      ? (soal: Soal, pilihan: Huruf, benar: boolean) =>
                  kirimJawaban(sesi, {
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
                  })
      : undefined;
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
          onMasuk={coba ? onKeluar : undefined}
        />
      </div>
      {sesi && halaman === "profil" && <div className="sm:hidden" style={{ height: "env(safe-area-inset-top, 0px)" }} aria-hidden="true" />}
      {gagalSimpan && <p className="bg-[#FEF3C7] px-4 py-2 text-center text-sm font-semibold text-[#92400E]">{t.akunGagalSimpan}</p>}
      {learning && <Jalur key={halaman} theory={halaman==="teori"} topicLink={topicLink}
        switchView={id=>{pindah(halaman==="teori"?"belajar":"teori");setTopicLink(id)}}
        practiceStart={practiceStart} settings={pengaturan} onPractice={mulai}
        onFeedback={sesi ? () => setMasukan({}) : undefined} storageKey={kunciSimpan ?? "local"} progres={progres} kelasAwal={sesi?.kelas ?? pengaturan.kelas} ubah={ubah} onMulai={mulaiJalur} batasUnit={coba ? 1 : undefined} onLangganan={() => setLangganan(true)} onJawabKebun={catatUntukGuru("jalur")} />}
      {halaman === "pelajaran" && sesiJalur && (
        <Pelajaran key={kunciSesi} sesi={sesiJalur} progres={progres} ubah={ubah} onKeluar={() => pindah("belajar")} onMulai={mulaiJalur} onJawab={catatUntukGuru("jalur")} />
      )}
      {halaman === "ujian" && (
        <Suspense fallback={<p className="py-10 text-center">{t.jalurMemuat}</p>}>
          <ExamCenter key={kunciSimpan} learner={kunciSimpan ?? "local"} trial={coba} subscribe={() => setLangganan(true)}
            active={examSection} onSelect={setExamSection} />
        </Suspense>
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
          onJawab={catatUntukGuru(pengaturan.mode)}
        />
      )}
      {halaman === "guru" && guru && sesi && <Guru sesi={sesi} onSesi={(s) => onSesi?.(s)} />}
      {halaman === "statistik" && <Statistik progres={progres} onReset={() => { resetPractice(kunciSimpan ?? "local"); setProgres(progresBaru(progres.nama)); }} keBeranda={() => pindah("belajar",true)} />}

      {!sedangLatihan && <MenuBawah aktif={halaman as TujuanMenu} guru={guru} coba={coba} onPilih={pilihMenu} />}

      {halaman !== "pelajaran" && <footer className={`px-4 pt-4 text-center text-xs text-redup ${sedangLatihan ? "pb-10" : "pb-28 sm:pb-10"}`}>
        <span className="font-semibold text-tinta">Olympic Edu</span> · {halaman === "teori" ? t.footerTeori : halaman === "ujian" ? t.footerUjian : SHEET_URL ? t.footerKirim : t.footer}
      </footer>}

      {langganan && (
        <Langganan
          onTutup={() => setLangganan(false)}
          onMasuk={() => {
            setLangganan(false);
            onKeluar?.();
          }}
        />
      )}

      {masukan && sesi && <Masukan sesi={sesi} soalId={masukan.soalId} halaman={halaman} onTutup={() => setMasukan(null)} />}

      {badgeBaru[0] && (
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
          </div>
        </div>
      )}
    </div>
  );
}
