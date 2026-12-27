import { useCallback, useState } from "react";
import { createPortal } from "react-dom";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { askToInstall, useInstallWay } from "../lib/install";
import Dialog from "./Dialog";
import Ikon from "./Ikon";

/** Adds Olympic Edu to the home screen. Shows nothing when the app is already installed or can't be. */
export default function InstallApp({ className, guest = false }: { className: string; guest?: boolean }) {
  const tr = translate(useBahasa().bahasa);
  const way = useInstallWay();
  const [guide, setGuide] = useState(false);
  const close = useCallback(() => setGuide(false), []);
  if (!way) return null;
  const label = tr("Pasang aplikasi", "Install the app", "安裝應用程式");
  const steps = way === "ios" ? [
    tr("Ketuk tombol Bagikan (kotak dengan panah ke atas). Kalau tidak terlihat, ketuk ••• dulu.", "Tap Share, the square with an arrow pointing up. If you can’t see it, tap ••• first.", "點一下「分享」（方框加向上箭頭）。如果沒看到，請先點 •••。"),
    tr("Gulir ke bawah, lalu pilih Tambah ke Layar Utama.", "Scroll down and choose Add to Home Screen.", "往下捲動，選擇「加入主畫面」。"),
    tr("Ketuk Tambah.", "Tap Add.", "點一下「加入」。"),
  ] : [
    tr("Buka menu browser (biasanya ⋮ di pojok atas).", "Open the browser menu, usually ⋮ in the top corner.", "打開瀏覽器選單（通常是角落的 ⋮）。"),
    tr("Pilih Tambahkan ke layar utama atau Instal aplikasi.", "Choose Add to home screen or Install app.", "選擇「加到主畫面」或「安裝應用程式」。"),
    tr("Ikuti petunjuknya sampai ikon Olympic Edu muncul.", "Follow the steps until the Olympic Edu icon appears.", "依照指示操作，直到出現 Olympic Edu 圖示。"),
  ];
  return <>
    <button type="button" className={className} onClick={() => way === "prompt" ? void askToInstall() : setGuide(true)}>
      <Ikon nama="unduh" className="h-5 w-5 shrink-0" />{label}
    </button>
    {guide && createPortal(<Dialog judul={label} onTutup={close}>
      <ol className="grid gap-3">
        {steps.map((step, i) => <li key={step} className="flex items-start gap-3 font-semibold text-tinta">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-utama text-sm font-extrabold text-white" aria-hidden="true">{i + 1}</span>
          <span className="pt-0.5">{step}</span>
        </li>)}
      </ol>
      <div className="mt-4 grid gap-2 rounded-2xl bg-[#f1f7ff] p-4 text-sm text-tinta">
        <p>{way === "ios"
          ? tr("Pilihannya tidak ada? Buka halaman ini di Safari.", "Can’t find the option? Open this page in Safari.", "找不到這個選項嗎？請用 Safari 開啟這個頁面。")
          : tr("Pilihannya tidak ada? Buka halaman ini di Chrome.", "Can’t find the option? Open this page in Chrome.", "找不到這個選項嗎？請用 Chrome 開啟這個頁面。")}</p>
        {/* iPhones keep a home screen app's saved data apart from the browser's. */}
        {way === "ios" && <p>{guest
          ? tr("Di iPhone dan iPad, aplikasi mulai dari awal. Progres uji cobamu tetap ada di browser ini.", "On iPhone and iPad, the app starts fresh. Your trial progress stays in this browser.", "在 iPhone 和 iPad 上，應用程式會從頭開始。你的試用進度仍會留在這個瀏覽器。")
          : tr("Di iPhone dan iPad, masuk sekali lagi di aplikasinya. Progres akunmu akan ikut.", "On iPhone and iPad, sign in once more inside the app. Your account progress comes with you.", "在 iPhone 和 iPad 上，請在應用程式裡再登入一次，帳號進度就會跟著你。")}</p>}
      </div>
      <button type="button" className="mt-4 w-full rounded-xl p-2 font-bold text-utama" onClick={close}>{tr("Tutup", "Close", "關閉")}</button>
    </Dialog>, document.body)}
  </>;
}
