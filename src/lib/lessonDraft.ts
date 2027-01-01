import type { Kelas, LessonDraft, LessonPick, Mapel, Progres, Soal } from "../types";
import { soalPengganti } from "./jalur";
import { countPicture } from "./countingCoach";

export const heartKey = (grade: Kelas, subject: Mapel) => `hearts-${grade}-${subject}`;

export function newDraft(questions: Soal[]): LessonDraft {
  const ids = questions.map(q => q.id);
  // An unseen Mandarin retry can be a sentence puzzle even when no puzzle was drawn initially.
  const tileSeed = questions.some(q => q.kata) ? Math.floor(Math.random() * 0x100000000) : undefined;
  return { ids, tileSeed, pending: ids, first: [], turn: 0, streak: 0, elapsedMs: 0, updatedAt: Date.now() };
}

/** Rebuild a saved shuffle from this lesson's bank, never from a different path or locked unit. */
export function restoreDraft(draft: LessonDraft | undefined, pool: Soal[]) {
  if (!draft || !Array.isArray(draft.ids) || !draft.ids.length || !Array.isArray(draft.pending)
    || !Array.isArray(draft.first) || !Number.isInteger(draft.turn) || draft.turn < draft.first.length
    || !Number.isFinite(draft.elapsedMs) || !Number.isFinite(draft.updatedAt) || !Number.isInteger(draft.streak)) return;
  const available = new Map(pool.map(q => [q.id, q]));
  const ids = new Set(draft.ids);
  if (draft.alternates && Object.entries(draft.alternates).some(([id, variants]) =>
    !ids.has(id) || !Array.isArray(variants) || variants.some(v => typeof v !== "string"))) return;
  if (draft.ids.some(id => !available.has(id)) || draft.pending.some(id => !ids.has(id))
    || draft.first.some(a => !a || !ids.has(a.id) || typeof a.correct !== "boolean")
    || (draft.finish ? !ids.has(draft.finish.id) || !["selesai", "gagal", "hatiHabis"].includes(draft.finish.result)
      : !draft.pending.length)) return;
  // If an older or edited bank no longer has this picture, retain the ordinary queued retry.
  const coach = draft.countCoach;
  if (coach) {
    const q = available.get(coach.id);
    const picture = q && countPicture(q);
    if (!picture || !draft.pending.includes(coach.id) || !draft.first.some(a => a.id === coach.id && !a.correct)
      || !["hint", "model", "fresh", "solved"].includes(coach.phase) || !Array.isArray(coach.marks)
      || coach.marks.some(i => !Number.isInteger(i) || i < 0 || i >= picture.count)
      || new Set(coach.marks).size !== coach.marks.length) {
      draft = { ...draft, countCoach: undefined };
    }
  }
  return { draft, soal: draft.ids.map(id => available.get(id)!) };
}

/** Keep the original question for progress. A Mandarin retry can show another form of the same word. */
export function draftQuestion(draft: LessonDraft, selected: Soal[], reserve: Soal[] = []) {
  const id = draft.finish?.id ?? draft.pending[0];
  const initial = selected.find(q => q.id === id);
  const variants = draft.alternates?.[id];
  if (!initial?.kata || !variants?.length) return initial;
  const latest = variants[variants.length - 1];
  return reserve.find(q => q.id === latest && q.kata === initial.kata && q.topik.en === initial.topik.en) ?? initial;
}

/** Do not re-use a scheduled exercise or another retry. Match by ID across restored banks. */
export function retryVariant(q: Soal, draft: LessonDraft, reserve: Soal[], p: Progres, listening: boolean) {
  const used = new Set([...draft.ids, ...Object.values(draft.alternates ?? {}).flat()]);
  const available = reserve.filter(item => listening || item.pola !== "dengar");
  const other = soalPengganti(q, available, available.filter(item => used.has(item.id)), p);
  return other.id === q.id ? undefined : other.id;
}

export function tileOrder(q: Soal | undefined, pick: LessonPick | undefined): number[] {
  const size = q?.susunan?.length;
  if (!size || !Array.isArray(pick) || pick[0] !== 0 || pick.length > size || new Set(pick).size !== pick.length
    || pick.some(n => !Number.isInteger(n) || n < 0 || n >= size)) return [0];
  return pick;
}

/** Save one seed per lesson so both unused tiles and placed tiles survive a reload. */
export function shuffleTiles(size: number, seed: number) {
  const rest = Array.from({ length: size - 1 }, (_, i) => i + 1);
  for (let i = rest.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = (seed >>> 8) % (i + 1);
    [rest[j], rest[i]] = [rest[i], rest[j]];
  }
  if (rest.length > 1 && rest.every((n,i) => n === i+1)) [rest[0], rest[1]] = [rest[1], rest[0]];
  return rest;
}

/** Only the first attempt counts towards accuracy. Repeated mistakes rotate at the back
 * of the queue without making the stored draft grow on every retry. */
export function checkTurn(current: LessonDraft, pick: LessonPick, correct: boolean, retryMisses: boolean,
  stop: "gagal" | "hatiHabis" | undefined, elapsedMs: number, replacement?: string): LessonDraft {
  const [id, ...pending] = current.pending;
  if (!correct && retryMisses) pending.push(id);
  const first = current.first.some(a => a.id === id) ? current.first : [...current.first, { id, pick, correct }];
  const result = stop ?? (!pending.length ? "selesai" : undefined);
  const alternates = replacement && !result && retryMisses && !correct
    ? { ...current.alternates, [id]: [...(current.alternates?.[id] ?? []), replacement] }
    : current.alternates;
  return {
    ids: current.ids, tileSeed: current.tileSeed, alternates, pending, first, turn: current.turn + 1, streak: correct ? current.streak + 1 : 0,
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
