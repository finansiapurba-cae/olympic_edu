import { useState, useSyncExternalStore } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { storageFailed, watchStorage } from "../lib/storageHealth";
import type { Progres } from "../types";
import Logo from "./Logo";
import Tombol from "./Tombol";

export function StorageNotice() {
  const { bahasa } = useBahasa();
  const failed = useSyncExternalStore(watchStorage, storageFailed);
  if (!failed) return null;
  return <p role="alert" className="bg-amber-100 px-4 py-3 text-center font-bold text-amber-950">
    {translate(bahasa)("Penyimpanan browser bermasalah. Sebagian kemajuan bisa hilang saat keluar atau memuat ulang. Periksa ruang dan izin penyimpanan.",
      "This browser couldn’t save or read some data. Keep this page open and check storage space and permissions.",
      "瀏覽器無法讀取或儲存部分資料。請先保持此頁開啟，檢查儲存空間和權限。")}
  </p>;
}

function ProgressCount({ p }: { p: Progres }) {
  const tr = translate(useBahasa().bahasa);
  const count = (items: object | undefined) => Object.keys(items ?? {}).length;
  return <p className="text-sm text-slate-700">
    {p.totalDijawab} {tr("jawaban", "answers", "次作答")} · {count(p.jalur?.selesai)} {tr("tahap selesai", "steps completed", "個完成的關卡")} · {count(p.englishMedia) + count(p.mandarin)} {tr("aktivitas bahasa", "language activities", "個語言活動")} · {count(p.lessonDrafts)} {tr("belum selesai", "in progress", "個進行中")}
  </p>;
}

export function ProgressChoice({ name, local, cloud, choose, leave }: {
  name: string; local: Progres; cloud?: Progres; choose: (local: boolean) => boolean; leave: () => void;
}) {
  const tr = translate(useBahasa().bahasa);
  const [failed, setFailed] = useState(false);
  return <main className="grid min-h-screen place-items-center bg-blue-50 p-4 text-tinta">
    <section className="grid w-full max-w-md gap-4 rounded-3xl bg-white p-6 shadow-kartu">
      <Logo />
      <h1 className="text-2xl font-extrabold">{cloud
        ? tr("Ada dua versi kemajuan", "Two different saves", "有兩份不同的進度")
        : tr("Ini latihanmu?", "Is this your practice?", "這是你的練習嗎？")}</h1>
      <p className="font-bold">{name}</p>
      <p>{cloud
        ? tr("Pilih satu versi untuk semua perangkat. Versi lain disimpan sebagai cadangan di browser ini. Buka Statistik untuk memulihkannya.",
          "Choose which save to use on all devices. You can restore the other copy from Statistics in this browser.",
          "選擇所有裝置要使用的進度。另一份會備份在此瀏覽器中，可從統計頁還原。")
        : tr("Salin latihan tamu ke akun ini hanya jika itu milikmu. Jika milik orang lain, pilih pisahkan.",
          "Only copy the guest’s work into this account if it belongs to you. If someone else practised here, keep it separate.",
          "只有在這是你本人的練習時，才複製到帳號。若是別人的練習，請分開保存。")}</p>
      {cloud && <div className="rounded-xl bg-blue-50 p-3">
        <strong>{tr("Akun", "Account", "帳號")}</strong><ProgressCount p={cloud}/>
      </div>}
      <div className="rounded-xl bg-amber-50 p-3">
        <strong>{cloud ? tr("Perangkat ini", "This device", "此裝置") : tr("Latihan tamu", "Guest practice", "訪客練習")}</strong><ProgressCount p={local}/>
      </div>
      {failed && <p role="alert" className="font-bold text-red-800">{tr("Cadangan gagal disimpan. Kosongkan ruang lalu coba lagi.", "Couldn’t save a backup. Free up space and try again.", "無法儲存備份。請清出空間後再試。")}</p>}
      <Tombol onClick={() => setFailed(!choose(false))}>{cloud ? tr("Gunakan versi akun", "Use account save", "使用帳號進度") : tr("Pisahkan latihan tamu", "Keep guest work separate", "分開保存")}</Tombol>
      <Tombol varian="kedua" onClick={() => setFailed(!choose(true))}>{cloud ? tr("Gunakan versi perangkat ini", "Use this device’s save", "使用此裝置進度") : tr("Ya, salin latihan saya", "Yes, copy my practice", "是的，複製我的練習")}</Tombol>
      <Tombol varian="teks" onClick={leave}>{tr("Keluar", "Sign out", "登出")}</Tombol>
    </section>
  </main>;
}
