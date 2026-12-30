import type { Kelas, LessonDraft, Mapel, Progres, Soal } from "../types";

export const heartKey = (grade: Kelas, subject: Mapel) => `hearts-${grade}-${subject}`;

export function newDraft(questions: Soal[]): LessonDraft {
  const ids = questions.map(q => q.id);
  return { ids, pending: ids, first: [], turn: 0, streak: 0, elapsedMs: 0, updatedAt: Date.now() };
}

/** Rebuild a saved shuffle from this lesson's bank, never from a different path or locked unit. */
export function restoreDraft(draft: LessonDraft | undefined, pool: Soal[]) {
  if (!draft || !Array.isArray(draft.ids) || !draft.ids.length || !Array.isArray(draft.pending)
    || !Array.isArray(draft.first) || !Number.isInteger(draft.turn) || draft.turn < draft.first.length
    || !Number.isFinite(draft.elapsedMs) || !Number.isFinite(draft.updatedAt) || !Number.isInteger(draft.streak)) return;
  const available = new Map(pool.map(q => [q.id, q]));
  const ids = new Set(draft.ids);
  if (draft.ids.some(id => !available.has(id)) || draft.pending.some(id => !ids.has(id))
    || draft.first.some(a => !a || !ids.has(a.id) || typeof a.correct !== "boolean")
    || (draft.finish ? !ids.has(draft.finish.id) || !["selesai", "gagal", "hatiHabis"].includes(draft.finish.result)
      : !draft.pending.length)) return;
  return { draft, soal: draft.ids.map(id => available.get(id)!) };
}

/** Only the first attempt counts towards accuracy. Repeated mistakes rotate at the back
 * of the queue without making the stored draft grow on every retry. */
export function checkTurn(current: LessonDraft, pick: string | boolean, correct: boolean, retryMisses: boolean,
  stop: "gagal" | "hatiHabis" | undefined, elapsedMs: number): LessonDraft {
  const [id, ...pending] = current.pending;
  if (!correct && retryMisses) pending.push(id);
  const first = current.first.some(a => a.id === id) ? current.first : [...current.first, { id, pick, correct }];
  const result = stop ?? (!pending.length ? "selesai" : undefined);
  return {
    ids: current.ids, pending, first, turn: current.turn + 1, streak: correct ? current.streak + 1 : 0,
    elapsedMs, updatedAt: Date.now(),
    // Leave the final checked screen ready for Continue, without charging a second heart or answer.
    ...(result ? { finish: { id, result }, pick } : {}),
  };
}

export function saveDraft(p: Progres, key: string, draft: LessonDraft): Progres {
  return { ...p, lessonDrafts: { ...p.lessonDrafts, [key]: draft } };
}

export function clearDraft(p: Progres, key: string): Progres {
  const lessonDrafts = { ...p.lessonDrafts };
  delete lessonDrafts[key];
  return { ...p, lessonDrafts };
}
