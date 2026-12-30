import { useState } from "react";
import { useBahasa } from "../i18n";
import { readBackup } from "../lib/accountProgress";
import { translate } from "../lib/bibi";
import Dialog from "./Dialog";
import Tombol from "./Tombol";

export type ProgressAction = "reset" | "restore" | "other" | "device";
export type ProgressProps = {
  learner: string;
  username?: string;
  onManage: (action: ProgressAction) => "pending" | "failed" | "done";
};

export default function ProgressControls({ learner, username, onManage }: ProgressProps) {
  const { t, bahasa, locale } = useBahasa();
  const tr = translate(bahasa);
  const [action, setAction] = useState<ProgressAction>();
  const [status, setStatus] = useState<ReturnType<typeof onManage>>();
  const backup = readBackup(learner);
  const other = readBackup(learner, true);
  const titles = {
    reset: username ? tr("Atur ulang akun", "Reset account progress", "重設帳號進度") : tr("Atur ulang latihan di sini", "Reset practice on this device", "重設本機練習"),
    device: tr("Hapus dari perangkat ini", "Clear this device", "清除此裝置的資料"),
    other: tr("Pulihkan versi lain", "Restore other save", "還原另一份進度"),
    restore: tr("Pulihkan cadangan", "Restore backup", "還原備份"),
  };
  const scope = username
    ? tr("Perubahan berlaku untuk semua perangkat yang memakai akun ini.", "This changes learning progress on every device using this account.", "所有使用此帳號的裝置都會同步變更學習進度。")
    : tr("Hanya latihan di browser ini yang berubah.", "Only practice in this browser will change.", "只會更改此瀏覽器的練習。");
  const actions: ProgressAction[] = [];
  if (backup) actions.push("restore");
  if (other) actions.push("other");
  if (username) actions.push("device");
  actions.push("reset");
  return <section className="mt-6 grid gap-3 rounded-2xl border border-garis bg-white p-5 sm:p-6">
    <h2 className="text-lg font-extrabold">{tr("Kelola kemajuan", "Manage progress", "管理進度")} {username && "· @" + username}</h2>
    {backup && <p>{tr("Cadangan di browser ini", "Backup in this browser", "此瀏覽器的備份")} · {new Date(backup.savedAt).toLocaleString(locale)} · {backup.progress.totalDijawab} {tr("jawaban", "answers", "次作答")}</p>}
    {other && <p>{tr("Versi lain", "Other save", "另一份進度")} · {new Date(other.savedAt).toLocaleString(locale)} · {other.progress.totalDijawab} {tr("jawaban", "answers", "次作答")}</p>}
    <div className="flex flex-wrap gap-3">
      {actions.map(kind => <Tombol key={kind} varian="kedua" className={kind === "reset" ? "text-salah" : ""} onClick={() => {
        setStatus(undefined);
        setAction(kind);
      }}>{titles[kind]}</Tombol>)}
    </div>
    {status === "done" && <p role="status">{tr("Perubahan diterapkan. Cadangan sebelumnya bisa dipulihkan di sini.", "Changes applied. You can restore the previous copy here.", "已變更進度。可在此還原上一份備份。")}</p>}
    {action && <Dialog judul={titles[action] + "?"} onTutup={() => setAction(undefined)}>
      {username && <p className="mb-3 font-bold">@{username}</p>}
      {action === "device" ? <p>{tr(
        "Kamu akan keluar. Salinan akun, hasil ujian, laporan mingguan, dan cadangan akun ini akan dihapus dari browser. Hasil dan cadangan lokal tidak bisa dipulihkan. Kemajuan di server tetap tersimpan.",
        "You’ll sign out. This removes the cached account, exam attempts, weekly report and backup for this learner from this browser. Local results and backups cannot be recovered. Your account progress stays on the server.",
        "你將登出。此瀏覽器會移除這個帳號的暫存、測驗、週報及備份。本機成績和備份無法還原。伺服器上的帳號進度會保留。")}</p> :
        <div className="grid gap-3">
          <p className="font-bold">{scope}</p>
          <p>{action === "reset" ? tr(
            "Skor, pelajaran, dan kebun akan dimulai dari awal. Hasil ujian dan laporan mingguan juga dihapus dari browser ini.",
            "Scores, lessons and the garden will start over. Exam attempts and weekly reports will also be cleared in this browser.",
            "分數、課程和花園會重新開始，也會清除此瀏覽器的測驗紀錄與週報。")
            : tr("Kemajuan saat ini akan diganti dengan cadangan.", "The backup will replace your current progress.", "備份會取代目前的進度。")}</p>
          <p>{tr("Kemajuan saat ini akan menggantikan cadangan untuk tindakan ini.", "Your current progress will replace the previous backup for this action.", "目前的進度將取代這個操作的舊備份。")}</p>
          {username && <p>{tr("Catatan jawaban guru tidak berubah.", "Teacher answer records stay unchanged.", "老師的作答紀錄會保留。")}</p>}
        </div>}
      {status === "pending" && <p role="alert" className="mt-3 font-bold text-amber-900">{tr("Hubungkan ke internet dan tunggu sinkronisasi, lalu coba lagi.", "Connect and wait for your work to sync, then try again.", "請連上網路，等待同步完成後再試。")}</p>}
      {status === "failed" && <p role="alert" className="mt-3 font-bold text-red-800">{tr("Periksa penyimpanan browser, lalu coba lagi.", "Check browser storage and try again.", "請檢查瀏覽器儲存空間後再試。")}</p>}
      <div className="mt-5 grid gap-2">
        <Tombol varian="kedua" onClick={() => setAction(undefined)}>{t.batal}</Tombol>
        <Tombol varian={action === "restore" || action === "other" ? "utama" : "bahaya"} onClick={() => {
          const result = onManage(action);
          setStatus(result);
          if (result === "done") setAction(undefined);
        }}>{titles[action]}</Tombol>
      </div>
    </Dialog>}
  </section>;
}
