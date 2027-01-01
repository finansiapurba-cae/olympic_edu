import type { Bahasa, Huruf, Kelas, TeksSoal } from "../types";

export const trialGrades = [1, 2, 3, 4, 5, 6] as const;
export const trialSubjects = ["mtk", "eng", "zh", "bio"] as const;
export type TrialSubject = typeof trialSubjects[number];
export type TrialSamples = Record<Kelas, Record<TrialSubject, {
  id: string;
  topic: Record<Bahasa, string>;
  answer: Huruf;
  text: Record<Bahasa, TeksSoal>;
  picture?: string;
}>>;

/** A bare trial URL opens the original guest entry. Explicit links open a selected lesson. */
export function readTrialRequest(search: string): { grade?: Kelas; subject?: TrialSubject } | null {
  const query = new URLSearchParams(search);
  if (query.get("start") !== "trial") return null;
  const grade = trialGrades.find(k => String(k) === query.get("grade"));
  const subject = trialSubjects.find(s => s === query.get("subject"));
  return grade && subject ? { grade, subject } : {};
}

export function trialQuery(grade: Kelas, subject: TrialSubject) {
  return "?start=trial&grade=" + grade + "&subject=" + subject;
}
