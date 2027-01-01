import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import Logo from "../components/Logo";
import Dialog from "../components/Dialog";
import bee from "../assets/bee.webp";
import "./Masuk.css";
import Tombol from "../components/Tombol";
import Ikon from "../components/Ikon";
import InstallApp from "../components/InstallApp";
import LanguagePicker from "../components/LanguagePicker";
import { useBahasa } from "../i18n";
import { AkunError, masuk, simpanProfil, type Sesi } from "../lib/akun";
import type { Kelas } from "../types";
import { readTrialRequest, type TrialSubject } from "../publicPages/trial";
import { Landing } from "../publicPages/PublicPages";
import { parentCopy } from "../publicPages/copy";
import { adminChat } from "../config/business";
import { muatProgres } from "../lib/progres";

const kolom = "h-[52px] w-full rounded-2xl border-[1.5px] border-[#CBD5E1] bg-white px-4 text-base font-medium text-tinta placeholder:text-redup/70 focus:border-utama focus:outline-none focus:ring-4 focus:ring-utama/15";

function Bingkai({ children }: { children: ReactNode }) {
  const { t } = useBahasa();
  return (
    <div className="welcome">
      <header className="welcome-header">
        <Logo />
        <LanguagePicker />
      </header>
      <main className="welcome-main">
        <div className="welcome-hero">
          <div className="welcome-copy">
            <p className="welcome-title">{t.sapa1}<br />
              <span>{t.sapa2}
                <svg viewBox="0 0 380 24" aria-hidden="true">
                  <path d="M3 17Q160 -11 374 12Q382 14 374 18C237 10 117 10 7 24Q-3 24 3 17" fill="#ffbe16"/>
                </svg>
              </span>
            </p>
            <p className="welcome-sub">{t.sapaSub}</p>
          </div>
          <div className="flight" aria-hidden="true">
            <svg className="trail" viewBox="0 0 560 340" fill="none">
              <path d="M-64 209C24 276 137 217 108 174S20 243 175 223Q312 199 386 153Q555 34 484 49C425 62 482 165 568 117" stroke="white" strokeWidth="4" strokeDasharray="8 12" strokeLinecap="round"/>
              <g fill="#ffcf25" stroke="#fff" strokeWidth="3" strokeLinejoin="round">
                <path d="M73 57l7 14 16 2-12 12 3 16-14-8-15 8 3-16-12-12 17-2Z" transform="rotate(-16 73 80)"/>
                <path d="M464 204l6 12 14 2-10 10 2 14-12-7-13 7 3-14-10-10 14-2Z" transform="rotate(14 464 225)"/>
              </g>
            </svg>
            <span className="symbol sum">+</span><span className="symbol letter" lang="zh-Hant">文</span>
            <img className="bee" src={bee} alt="" width="800" height="800" />
          </div>
        </div>
        <section className="welcome-panel">{children}</section>
      </main>
    </div>
  );
}

function Galat({ pesan }: { pesan: string }) {
  if (!pesan) return null;
  return (
    <p role="alert" className="rounded-xl bg-salah-muda px-4 py-3 text-sm font-semibold text-salah">
      {pesan}
    </p>
  );
}

export default function Masuk({ onMasuk, onCoba }: { onMasuk: (s: Sesi) => void; onCoba?: (grade?: Kelas, subject?: TrialSubject) => void }) {
  const { t, bahasa, setBahasa } = useBahasa();
  const c = parentCopy[bahasa];
  const [grade, setGrade] = useState<Kelas>(() => muatProgres("coba").jalur?.kelas ?? 1);
  const [hasTrial] = useState(() => { const trial = muatProgres("coba"); return trial.totalDijawab > 0 || (trial.activities ?? 0) > 0; });
  const [login, setLogin] = useState(() => window.location.hash === "#login");
  const [username, setUsername] = useState("");
  const [sandi, setSandi] = useState("");
  const [lihat, setLihat] = useState(false);
  const [galat, setGalat] = useState("");
  const [proses, setProses] = useState(false);
  const passwordHelp = adminChat(c.passwordMessage);
  const accountHelp = adminChat(c.accountMessage(grade));

  useEffect(() => {
    const request = readTrialRequest(window.location.search);
    if (request && onCoba) {
      const url = new URL(window.location.href);
      // The sets screen reads its own grade, including on a first guest visit.
      for (const key of ["start", "subject"]) url.searchParams.delete(key);
      if (url.searchParams.get("section") !== "sets") url.searchParams.delete("grade");
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      onCoba(request.grade, request.subject);
    }
  }, [onCoba]);

  const closeLogin = useCallback(() => {
    setLogin(false);
    if (window.location.hash === "#login") window.history.replaceState(null, "", window.location.pathname);
  }, []);

  const kirim = async (e: FormEvent) => {
    e.preventDefault();
    setGalat("");
    if (!username.trim() || !sandi) return setGalat(t.akunGalat.kosong);
    setProses(true);
    try {
      const session = await masuk(username, sandi);
      closeLogin();
      onMasuk(session);
    } catch (err) {
      setGalat(t.akunGalat[err instanceof AkunError ? err.kode : "lain"]);
    } finally {
      setProses(false);
    }
  };

  return (
    <>
      <Landing language={bahasa} grade={grade} onGrade={setGrade} onLanguage={setBahasa} onTrial={onCoba} onLogin={() => setLogin(true)}
        install={<InstallApp className="parent-login" guest={hasTrial} />} />
      {login && <Dialog judul={t.akunMasuk} onTutup={proses ? undefined : closeLogin}>
      <p className="welcome-intro">{t.sapaMasuk}</p>
      <form className="login-form" onSubmit={kirim} noValidate>
        <label>
          {t.akunUsername}
          <span className="login-field">
            <Ikon nama="profil" />
            <input data-dialog-focus value={username} placeholder={t.isiNama} onChange={(e) => setUsername(e.target.value.slice(0, 40))} autoComplete="username" autoCapitalize="none" spellCheck={false} name="username" />
          </span>
        </label>
        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="sandi">{t.akunSandi}</label>
            {passwordHelp && <a className="login-help" href={passwordHelp} target="_blank" rel="noopener noreferrer">{t.lupa}</a>}
          </div>
          <div className="login-field">
            <Ikon nama="kunci" />
            <input id="sandi" type={lihat ? "text" : "password"} placeholder={t.isiSandi} value={sandi} onChange={(e) => setSandi(e.target.value)} autoComplete="current-password" name="password" />
            <button type="button" className="grid h-full w-11 shrink-0 place-items-center rounded-xl hover:text-utama" onClick={() => setLihat((v) => !v)} aria-label={lihat ? t.akunSembunyi : t.akunLihat}>
              <Ikon nama={lihat ? "tutupMata" : "mata"} />
            </button>
          </div>
        </div>
        <Galat pesan={galat} />
        <button type="submit" disabled={proses} className="login-action">
          {proses ? t.akunMenunggu : galat === t.akunGalat.jaringan ? t.cobaLagi : t.akunMasuk} <Ikon nama="maju" tebal={2.8} />
        </button>
      </form>

      <div className="mt-5 text-sm">
        {accountHelp ? <a className="login-help" href={accountHelp} target="_blank" rel="noopener noreferrer">{t.akunBelumPunya}</a>
          : <p className="font-bold">{t.akunBelumPunya} · {t.lupa}</p>}
        <p>{c.accountHint}</p>
        {!accountHelp && <p className="parent-unavailable">{c.noContact}</p>}
      </div>
      <button type="button" disabled={proses} onClick={closeLogin} className="mt-4 w-full rounded-xl p-2 font-bold text-utama">{t.tutupAkun}</button>
      </Dialog>}
    </>
  );
}

/** Pertama kali masuk: murid menulis nama lengkap dan kelasnya. */
export function LengkapiProfil({ sesi, onSelesai, onKeluar }: { sesi: Sesi; onSelesai: (s: Sesi) => void; onKeluar: () => void }) {
  const { t } = useBahasa();
  const [nama, setNama] = useState("");
  const [kelas, setKelas] = useState<Kelas>(sesi.kelas);
  const [galat, setGalat] = useState("");
  const [proses, setProses] = useState(false);

  const kirim = async (e: FormEvent) => {
    e.preventDefault();
    setGalat("");
    if (!nama.trim()) return setGalat(t.akunGalat.namaKosong);
    setProses(true);
    try {
      onSelesai(await simpanProfil(sesi, nama, kelas));
    } catch (err) {
      setGalat(t.akunGalat[err instanceof AkunError ? err.kode : "lain"]);
    } finally {
      setProses(false);
    }
  };

  return (
    <Bingkai>
      <h1 className="text-2xl font-extrabold text-tinta">
        {t.akunJudulProfil}
      </h1>
      <p className="mt-1 text-sm text-redup">{t.akunIsiProfil(sesi.username)}</p>
      <form className="mt-5 grid gap-4" onSubmit={kirim} noValidate>
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold text-tinta">{t.akunNama}</span>
          <input className={kolom} value={nama} onChange={(e) => setNama(e.target.value.slice(0, 40))} autoComplete="name" placeholder={t.akunNamaContoh} />
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold text-tinta">{t.akunKelas}</span>
          <select className={kolom} value={kelas} onChange={(e) => setKelas(Number(e.target.value) as Kelas)}>
            {[1, 2, 3, 4, 5, 6].map((k) => (
              <option key={k} value={k}>
                {t.kelasN(k)}
              </option>
            ))}
          </select>
        </label>
        <Galat pesan={galat} />
        <Tombol type="submit" disabled={proses} className="h-14 w-full rounded-2xl text-[17px] font-extrabold">
          {proses ? t.akunMenunggu : galat === t.akunGalat.jaringan ? t.cobaLagi : t.akunSimpanProfil}
        </Tombol>
      </form>
      <button type="button" onClick={onKeluar} className="mt-4 w-full text-center text-sm font-semibold text-redup hover:text-tinta">
        {t.akunKeluar}
      </button>
    </Bingkai>
  );
}
