import { reportStorageFailure } from "./storageHealth";
import type { Bahasa, Progres, Soal, Teks3 } from "../types";
import { tanggalLokal } from "./jalur";
import { translate } from "./bibi";

// Sharing metadata is device-local. It is deliberately outside the account progress payload.
type Week = {
  monday: string;
  topics: Record<string, Teks3>;
  misses: Record<string, Teks3>;
  // Every key is a distinct question answered this week. True if it was
  // answered correctly after a mistake at least once during this week.
  answers: Record<string, boolean>;
  // Store a translated skill label once even if many questions cover it.
  skillByQuestion?: Record<string, string>;
  skillLabels?: Record<string, Teks3>;
  partial?: boolean;
};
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
  if (saved?.monday !== monday || !saved.topics || !saved.misses) {
    return { monday, topics: {}, misses: {}, answers: {} };
  }
  if (saved.answers) return saved;
  // Earlier versions retained only unresolved misses and completed topics.
  // These miss IDs are known attempts; other past attempts cannot be reconstructed.
  return { ...saved, answers: Object.fromEntries(Object.keys(saved.misses).map(id => [id, false])), partial: true };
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
  if (!Object.keys(trial.topics).length && !Object.keys(trial.answers).length && !trial.partial) return;
  const account = weekFor(destination, now);
  const answers = { ...trial.answers };
  for (const [id, corrected] of Object.entries(account.answers)) answers[id] = corrected || !!answers[id];
  save(destination, {
    monday: account.monday, topics: { ...trial.topics, ...account.topics }, misses: { ...trial.misses, ...account.misses },
    answers, partial: trial.partial || account.partial,
    skillByQuestion: { ...trial.skillByQuestion, ...account.skillByQuestion },
    skillLabels: { ...trial.skillLabels, ...account.skillLabels },
  });
}

function rememberSkill(week: Week, question: Soal) {
  const key = JSON.stringify([question.kelas, question.mapel ?? "mtk", question.topik.id]);
  if (week.skillByQuestion?.[question.id] === key && week.skillLabels?.[key]) return false;
  (week.skillByQuestion ??= {})[question.id] = key;
  (week.skillLabels ??= {})[key] = {
    id: `Kelas ${question.kelas} · ${question.topik.id}`,
    en: `Grade ${question.kelas} · ${question.topik.en}`,
    zh: `${question.kelas} 年級 · ${question.topik.zh}`,
  };
  return true;
}

function markCorrect(week: Week, id: string, previouslyMissed: boolean) {
  const corrected = previouslyMissed || id in week.misses || !!week.answers[id];
  if (!(id in week.misses) && week.answers[id] === corrected) return false;
  week.answers[id] = corrected;
  delete week.misses[id];
  return true;
}

/** A successful in-lesson retry may use a variant of the original question. */
export function recordWeeklyCorrection(learner: string, originalId: string, originalQuestion?: Soal) {
  const week = weekFor(learner, new Date());
  const addedSkill = originalQuestion?.id === originalId && rememberSkill(week, originalQuestion);
  if (markCorrect(week, originalId, true) || addedSkill) save(learner, week);
}

export function recordMiss(learner: string, question: Soal, right: boolean, previouslyMissed = false) {
  const week = weekFor(learner, new Date());
  const addedSkill = rememberSkill(week, question);
  if (right) {
    if (!markCorrect(week, question.id, previouslyMissed) && !addedSkill) return;
  }
  else {
    week.answers[question.id] ??= false;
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

export function weeklyReport(learner: string, progress: Progres, language: Bahasa, now = new Date()) {
  const week = weekFor(learner, now);
  const tr = translate(language);
  const topics = Object.values(week.topics);
  const missed = pendingThisWeek(week, progress);
  const answers = Object.values(week.answers);
  const corrected = answers.filter(Boolean).length;
  const hasActivity = !!(answers.length || topics.length);
  const perSkill = new Map<string, { name: string; practised: number; corrected: number }>();
  for (const [id, wasCorrected] of Object.entries(week.answers)) {
    const key = week.skillByQuestion?.[id];
    const name = key && week.skillLabels?.[key]?.[language];
    if (!key || !name) continue;
    const skill = perSkill.get(key) ?? { name, practised: 0, corrected: 0 };
    skill.practised++;
    if (wasCorrected) skill.corrected++;
    perSkill.set(key, skill);
  }
  const skills = [...perSkill.values()].sort((a, b) => b.corrected - a.corrected || b.practised - a.practised);
  const skillLines = skills.slice(0, 3).map(({ name, practised, corrected }) => name + " — " + tr(
    `${practised} dikerjakan, ${corrected} diperbaiki`, `${practised} practised, ${corrected} corrected`, `作答 ${practised} 題，訂正 ${corrected} 題`,
  ));
  const otherSkills = skills.length - skillLines.length;
  if (otherSkills) skillLines.push(tr(`Serta ${otherSkills} topik lainnya`, `Plus ${otherSkills} other ${otherSkills === 1 ? "skill" : "skills"}`, `另有 ${otherSkills} 項技能`));
  const excerpt = (items: string[]) => items.length ? " · " + items.slice(0, 3).join(", ") + (items.length > 3 ? "…" : "") : "";
  const summary = [
    tr("Laporan mingguan Olympic Edu", "Olympic Edu weekly report", "Olympic Edu 本週學習報告"),
    week.monday + " – " + tanggalLokal(now),
    tr("Soal yang dikerjakan (tiap soal dihitung sekali)", "Questions practised (each counted once)", "作答題數（每題只計一次）") + " · " + answers.length,
    tr("Soal yang dijawab benar setelah pernah salah", "Questions answered correctly after a mistake", "曾答錯、本週答對的題數") + " · " + corrected,
    ...skillLines,
    tr("Topik baru selesai", "Newly completed topics", "新完成的主題") + " · " + topics.length + excerpt(topics.map(t => t[language])),
    tr("Soal minggu ini yang masih perlu dilatih", "This week’s questions still to practise", "本週仍需練習的題目") + " · " + missed.length +
      excerpt(missed.map(([id, question]) => question[language] + " (" + id + ")")),
    ...(week.partial ? [tr("Sebagian jawaban lama minggu ini belum tercatat dalam jumlah di atas.", "Some earlier answers this week are missing from these counts.", "本週較早的部分作答未計入以上數字。")] : []),
    tr("Laporan mencakup kegiatan di perangkat ini sejak pencatatan mingguan dimulai.", "Includes activity on this device since weekly tracking began.", "僅列入本裝置開始記錄每週活動後的學習進度。"),
  ].join("\n");
  return { ids: missed.map(([id]) => id), hasActivity, partial: !!week.partial, practised: answers.length, corrected, summary };
}

export function weeklySummary(learner: string, progress: Progres, language: Bahasa, now = new Date()) {
  return weeklyReport(learner, progress, language, now).summary;
}
