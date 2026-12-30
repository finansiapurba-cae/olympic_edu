import { listening, reading, mini } from "../data/tocfl";
import { bandAForms } from "../data/bandAForms";

export const sections = ["mini", "listening", "reading"] as const;
export const tocflTests = [{mini, listening, reading},...bandAForms];
export type Section = typeof sections[number];
export type Attempt = {
  end: number;
  remaining?: number;
  index: number;
  answers: number[];
  assisted: boolean;
  readingMode?: boolean;
  submitted: boolean;
  layout: 2;
};
export type RecordBook = Partial<Record<Section, Attempt>>;

export function readBook(saved: RecordBook, now: number, testIndex=0): RecordBook {
  const papers=tocflTests[testIndex];
  const book: RecordBook = {};
  for (const section of sections) {
    const entry = saved?.[section];
    const items = papers[section];
    if (!entry || !Number.isFinite(entry.end) || !Array.isArray(entry.answers) ||
        entry.answers.length !== items.length || !Number.isInteger(entry.index) ||
        entry.index < 0 || entry.index >= items.length ||
        !entry.answers.every((n,i) => Number.isInteger(n) && n >= -1 && n < items[i].choices.length)) continue;

    // An existing learner's chosen text must stay the same after rebalancing.
    const answers = entry.answers.map((n,i) => {
      if (entry.layout === 2 || n < 0) return n;
      const {choices, shift = 0} = items[i];
      return (n + choices.length - shift) % choices.length;
    });
    const expired = section === "mini" ? !(Number.isFinite(entry.remaining) && (entry.remaining ?? 0)>0) : entry.end <= now;
    book[section] = {...entry, answers, layout: 2, submitted: expired || !!entry.submitted};
  }
  return book;
}

export function score(attempt: Attempt, section: Section, testIndex=0) {
  return tocflTests[testIndex][section].filter((q,i) => q.answer === attempt.answers[i]).length;
}
