import Logo from "./Logo";
import { BAHASA, useBahasa } from "../i18n";
import Ikon from "./Ikon";

type Halaman = "belajar" | "beranda" | "statistik" | "guru";

export default function Navbar({
  nama,
  onNama,
  akun,
  halaman,
  onPindah,
  guru = false,
  onProfil,
  onMasuk,
}: {
  nama: string;
  onNama: (v: string) => void;
  /** bila murid masuk dengan akun: nama tidak diketik lagi, diganti tombol keluar */
  akun?: { username: string; onKeluar: () => void; onMasukan: () => void };
  halaman: Halaman | "latihan";
  onPindah: (h: Halaman) => void;
  /** akun guru melihat menu dashboard guru */
  guru?: boolean;
  /** HP: ketuk avatar untuk membuka halaman profil */
  onProfil?: () => void;
  /** mode coba gratis: ganti kolom nama dengan tombol masuk */
  onMasuk?: () => void;
}) {
  const { t, bahasa, setBahasa } = useBahasa();
  const inisial = (nama || akun?.username || "?").split(/\s+/).map((s) => s[0]).join("").slice(0, 2).toUpperCase();
  const link = (h: Halaman, label: string) => (
    <button
      type="button"
      onClick={() => onPindah(h)}
      className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
        halaman === h ? "bg-blue-100 text-blue-700" : "text-navy hover:bg-blue-50 hover:text-blue-700"
      }`}
      aria-current={halaman === h ? "page" : undefined}
    >
      {label}
    </button>
  );
  return (
    <header className="bg-white text-navy shadow-sm [&_.oe-logo]:text-2xl" style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
        <button type="button" onClick={() => onPindah("belajar")} className="flex items-center gap-3 text-left">
          <Logo />
        </button>
        {akun && (
          <button type="button" onClick={onProfil} aria-label={t.menuProfil} className="ml-auto flex items-center gap-2 rounded-full bg-blue-50 py-1 pl-1 pr-3 sm:hidden">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-xs font-extrabold text-utama">{inisial}</span>
            <span className="max-w-[9rem] truncate text-sm font-bold">{nama}</span>
          </button>
        )}
        <nav className={`${akun ? "hidden sm:flex" : "flex"} items-center gap-1`} aria-label="Menu">
          {link("belajar", t.menuBelajar)}
          {link("beranda", t.menuLatihan)}
          {link("statistik", t.menuStatistik)}
          {guru && link("guru", t.menuGuru)}
          {akun && (
            <button type="button" onClick={akun.onMasukan} className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold text-redup transition-colors hover:bg-blue-50 hover:text-blue-700">
              <Ikon nama="pesan" className="h-4 w-4" />
              {t.masukanTombol}
            </button>
          )}
        </nav>
        <div className={`${akun ? "hidden sm:flex" : "flex"} ml-auto w-full flex-wrap items-center gap-3 sm:w-auto`}>
          <div className="flex rounded-lg bg-blue-50 p-0.5" role="group" aria-label={t.pilihBahasa}>
            {BAHASA.map((b) => (
              <button
                key={b.kode}
                type="button"
                lang={b.kode === "zh" ? "zh-Hant" : b.kode}
                title={b.nama}
                aria-pressed={bahasa === b.kode}
                onClick={() => setBahasa(b.kode)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-bold transition-colors ${
                  bahasa === b.kode ? "bg-gradient-to-r from-[#E0F2FE] to-[#7DD3FC] text-[#0B1F4B]" : "text-navy hover:bg-blue-50 hover:text-blue-700"
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
          {akun ? (
            <div className="flex min-w-0 flex-1 items-center gap-2 sm:flex-none">
              <button type="button" onClick={onProfil} aria-label={t.menuProfil} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-xs font-extrabold text-utama">
                {inisial}
              </button>
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-sm font-bold">{nama}</span>
                <span className="block truncate text-xs text-redup">@{akun.username}</span>
              </span>
              <button type="button" onClick={akun.onKeluar} className="ml-auto rounded-lg border border-blue-100 px-3 py-1.5 text-xs font-bold text-navy hover:bg-blue-50 sm:ml-2">
                {t.akunKeluar}
              </button>
            </div>
          ) : onMasuk ? (
            <button type="button" onClick={onMasuk} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-extrabold text-white hover:bg-blue-700">
              {t.akunMasuk}
            </button>
          ) : (
          <label className="flex min-w-0 flex-1 items-center gap-2 sm:flex-none">
            <span className="text-sm font-medium text-redup">{t.namaPeserta}</span>
            <input
              id="nama-peserta"
              value={nama}
              onChange={(e) => onNama(e.target.value.slice(0, 40))}
              placeholder={t.tulisNama}
              className="min-w-0 flex-1 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-sm text-navy placeholder:text-redup focus:border-sigma focus:outline-none focus:ring-2 focus:ring-sigma/40 sm:w-44 sm:flex-none"
            />
          </label>
          )}
        </div>
      </div>
    </header>
  );
}
