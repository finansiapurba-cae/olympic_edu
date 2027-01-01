import type { CountCoachState, LessonDraft, Soal } from "../types";

/** Only plain counting pictures. A crossed-out object or a second group changes the skill. */
export function countPicture(q: Soal) {
  const v = q.visual;
  const g = v?.grup?.[0];
  if (q.kelas !== 1 || q.mapel || v?.j !== "hitung" || v.grup?.length !== 1 || v.op || !g || g.coret
    || !Number.isInteger(g.n) || g.n < 1 || g.n > 30 || g.n !== v.hasil
    || typeof g.e !== "string" || Number(q.teks.en.pilihan[q.kunci]) !== g.n) return;
  return { count: g.n as number, icon: g.e as string };
}

/** A neighbouring quantity tests the same skill. Reopening the draft recreates the same exercise. */
export function freshPicture(q: Soal, original: NonNullable<ReturnType<typeof countPicture>>) {
  const n = original.count;
  const hash = Array.from(q.id).reduce((value, c) => (value * 31 + c.charCodeAt(0)) >>> 0, 0);
  const count = n <= 2 ? n + 1 : n >= 20 ? n - 1 : n + (hash % 2 ? 1 : -1);
  const icons = ["🍎", "🐟", "🎈", "⭐"].filter(icon => icon !== original.icon);
  const low = Math.max(1, count - 1 - (hash % 2));
  const ordered = Array.from({length: 4}, (_, i) => low + i);
  return {count, icon: icons[hash % icons.length], options: hash % 3 ? ordered : ordered.reverse()};
}

export function beginCountCoach(next: LessonDraft, question: Soal, guess?: number): LessonDraft {
  const countCoach: CountCoachState = { id: question.id, phase: "hint", marks: [], guess };
  return { ...next, countCoach };
}

export function finishCountCoach(draft: LessonDraft, elapsedMs: number): LessonDraft {
  const { countCoach, ...rest } = draft;
  if (countCoach?.phase !== "solved") return draft;
  const pending = draft.pending.filter(id => id !== countCoach.id);
  return { ...rest, pending, elapsedMs, updatedAt: Date.now(),
    ...(!pending.length ? {finish: {id: countCoach.id, result: "selesai" as const}} : {}) };
}
