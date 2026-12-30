import { reportStorageFailure } from "./storageHealth";
import type { Bahasa, Progres, Soal, Teks3 } from "../types";
import { tanggalLokal } from "./jalur";
import { translate } from "./bibi";

// Sharing metadata is device-local. It is deliberately outside the account progress payload.
type Week = { monday: string; topics: Record<string, Teks3>; misses: Record<string, Teks3> };
const session = new Map<string, Week>();
const unsaved = new Set<string>();
export const weekKey = (learner: string) => "oe-local-week-v1:" + learner;

function weekFor(learner: string, now: Date): Week {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getDay() + 6) % 7);
  const monday = tanggalLokal(start);
  let saved = session.get(learner);
  try {
    if (!unsaved.has(learner)) {
      const raw = localStorage.getItem(weekKey(learner));
      saved = raw ? JSON.parse(raw) : undefined;
    }
  } catch { /* Private browsing. */ }
  return saved?.monday === monday && saved.topics && saved.misses ? saved : {monday, topics: {}, misses: {}};
}

function save(learner: string, data: Week) {
  session.set(learner, data);
  try {
    localStorage.setItem(weekKey(learner), JSON.stringify(data));
    unsaved.delete(learner);
  } catch { unsaved.add(learner); reportStorageFailure(); }
}

export function resetWeek(learner: string) {
  session.delete(learner);
  try {
    localStorage.removeItem(weekKey(learner));
    unsaved.delete(learner);
  } catch { unsaved.add(learner); reportStorageFailure(); }
}

/** Called only after adopting a trial into a confirmed empty account on this device. */
export function copyCurrentWeek(source: string, destination: string) {
  const now = new Date();
  const trial = weekFor(source, now);
  if (!Object.keys(trial.topics).length && !Object.keys(trial.misses).length) return;
  const account = weekFor(destination, now);
  save(destination, { monday: account.monday, topics: { ...trial.topics, ...account.topics }, misses: { ...trial.misses, ...account.misses } });
}

export function recordMiss(learner: string, question: Soal, right: boolean) {
  const week = weekFor(learner, new Date());
  if (right && !(question.id in week.misses)) return;
  if (right) delete week.misses[question.id];
  else {
    const excerpt = (lang: Bahasa) => {
      const text = question.teks[lang].pertanyaan.replace(/\$/g, "").replace(/\\times/g, "×")
        .replace(/\\div/g, "÷").replace(/\s+/g, " ").trim();
      return text.length > 96 ? text.slice(0, 95).trimEnd() + "…" : text || question.topik[lang];
    };
    week.misses[question.id] = { id: excerpt("id"), en: excerpt("en"), zh: excerpt("zh") };
  }
  save(learner, week);
}

export function recordTopic(learner: string, id: string, topic: Teks3) {
  const week = weekFor(learner, new Date());
  week.topics[id] = topic;
  save(learner, week);
}

function pendingThisWeek(week: Week, progress: Progres) {
  const pending = new Set(progress.salahIds);
  return Object.entries(week.misses).filter(([id]) => pending.has(id));
}

export function weeklyRetryIds(learner: string, progress: Progres, now = new Date()) {
  return pendingThisWeek(weekFor(learner, now), progress).map(([id]) => id);
}

export function weeklySummary(learner: string, progress: Progres, language: Bahasa, now = new Date()) {
  const week = weekFor(learner, now);
  const tr = translate(language);
  const topics = Object.values(week.topics);
  const missed = pendingThisWeek(week, progress);
  const excerpt = (items: string[]) => items.length ? " · " + items.slice(0, 3).join(", ") + (items.length > 3 ? "…" : "") : "";
  return [
    tr("Laporan mingguan Olympic Edu", "Olympic Edu weekly report", "Olympic Edu 本週學習報告"),
    week.monday + " – " + tanggalLokal(now),
    tr("Topik baru selesai", "Newly completed topics", "新完成的主題") + " · " + topics.length + excerpt(topics.map(t => t[language])),
    tr("Soal minggu ini yang masih perlu dilatih", "This week’s questions still to practise", "本週仍需練習的題目") + " · " + missed.length +
      excerpt(missed.map(([id, question]) => question[language] + " (" + id + ")")),
    tr("Laporan mencakup kegiatan di perangkat ini sejak pencatatan mingguan dimulai.", "Includes activity on this device since weekly tracking began.", "僅列入本裝置開始記錄每週活動後的學習進度。"),
  ].join("\n");
}
