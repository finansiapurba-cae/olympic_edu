import TimoSource from "./TimoSource";
import { useCallback, useMemo, useState } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { useResource } from "../lib/loading";
import { weeklyFocus } from "../lib/weeklyPractice";
import { weeklyReport, weeklyRetryIds } from "../lib/weeklyReport";
import type { Progres, Soal } from "../types";
import Dialog from "./Dialog";
import MathText from "./MathText";
import { whatsappShare } from "./ShareAchievement";

export default function WeeklyReportDialog({ learner, progress, onPractise, onClose }: {
  learner: string;
  progress: Progres;
  onPractise: (questions: Soal[]) => void;
  onClose: () => void;
}) {
  const { bahasa, t } = useBahasa();
  const tr = translate(bahasa);
  const [revision, refresh] = useState(0);
  const { ids, summary, hasActivity, partial } = useMemo(
    () => weeklyReport(learner, progress, bahasa), [learner, progress, bahasa, revision],
  );
  const load = useCallback(() => weeklyFocus(ids), [ids]);
  const { value: questions, error, retry } = useResource(load);
  const example = questions?.[0];
  const focusLabel = tr("Fokus latihan", "Skill to practise", "建議練習的技能");
  const exampleLabel = tr("Contoh soal", "Example question", "例題");
  const skill = example && [t.kelasN(example.kelas), t.mapelTab[example.mapel ?? "mtk"], example.topik[bahasa]].join(" · ");
  const shareText = example ? [summary, focusLabel + " · " + skill].join("\n") : summary;

  function start() {
    if (!questions?.length) return;
    // The local week or the saved report can change while this dialog is open.
    const stillPending = new Set(weeklyRetryIds(learner, progress));
    const current = questions.filter(question => stillPending.has(question.id));
    if (current.length) onPractise(current);
    else refresh(value => value + 1);
  }

  return <Dialog judul={tr("Laporan minggu ini", "This week's report", "本週學習報告")} onTutup={onClose}>
    {example && questions && <section className="mb-4 rounded-xl bg-blue-50 p-4">
      <h3 className="text-sm font-bold text-blue-800">{focusLabel}</h3>
      <p className="mt-1 font-extrabold text-tinta">{skill}</p>
      <p className="mt-3 text-xs font-bold text-redup">{exampleLabel}</p>
      <TimoSource pack={example.paket} question={example.id} />
      <p className="mb-4 whitespace-pre-line text-sm text-tinta"><MathText text={example.teks[bahasa].pertanyaan} /></p>
      <button data-dialog-focus className="share-action primary-share" type="button" onClick={start}>
        {tr(`Latih ${questions.length} soal ini`, `Practise ${questions.length === 1 ? "this question" : "these " + questions.length + " questions"}`, `練習這 ${questions.length} 題`)}
      </button>
    </section>}
    {!ids.length ? <div className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm">
      {hasActivity && !partial && <p className="font-bold">{tr("Latihan ulang minggu ini sudah tuntas.", "All caught up for this week.", "本週需要複習的題目都完成了。")}</p>}
      <p>{hasActivity || partial
        ? tr("Belum ada soal minggu ini yang perlu diulang di perangkat ini.", "There are no questions from this week to retry on this device.", "這部裝置上目前沒有本週需要重練的題目。")
        : tr("Belum ada jawaban yang tercatat di perangkat ini minggu ini. Jawab satu soal untuk memulai laporanmu.", "No answers recorded on this device this week yet. Answer a question to start your report.", "這部裝置本週尚未記錄作答。回答一道題目，就能開始累積本週的學習記錄。")}</p>
    </div> : !example && <div className="mb-4 text-sm" role="status">
      {error ? <><p>{tr("Soal latihan belum dapat dimuat.", "The practice questions could not be loaded.", "目前無法載入練習題目。")}</p>
        <button type="button" className="share-action" onClick={retry}>{tr("Coba lagi", "Try again", "再試一次")}</button></>
        : questions ? tr("Soal yang tercatat sudah tidak tersedia untuk diulang.", "These recorded questions are no longer available to practise.", "這些已記錄的題目已無法重練。")
          : tr("Menyiapkan latihan…", "Preparing your practice…", "正在準備練習…")}
    </div>}
    <p className="mb-4 whitespace-pre-line break-words text-sm leading-relaxed">{summary}</p>
    <div className="flex flex-wrap gap-2">
      <a className="share-action" target="_blank" rel="noopener noreferrer" href={whatsappShare(shareText)}>
        {tr("Bagikan lewat WhatsApp", "Share via WhatsApp", "透過 WhatsApp 分享")}
      </a>
      <button type="button" className="share-action" onClick={onClose}>{tr("Tutup", "Close", "關閉")}</button>
    </div>
  </Dialog>;
}
