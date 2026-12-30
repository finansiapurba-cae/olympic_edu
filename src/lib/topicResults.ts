import { setsKey } from "./practice";
import { reportStorageFailure } from "./storageHealth";

export type Mark = boolean | "recorded" | "self" | "skipped";
export type Practice = { recorded:number; self:number; skipped:number };
export type SpeakingResult = Practice & { when:number; completed:boolean };
export type SetResults = Record<string, number | SpeakingResult>;

export function summarize(marks:Mark[]) {
  const scored = marks.filter(m => typeof m === "boolean").length;
  const hits = marks.filter(m => m === true).length;
  const stars = !scored ? 0 : hits/scored >= .9 ? 3 : hits/scored >= .6 ? 2 : 1;
  const recorded = marks.filter(m => m === "recorded").length;
  const self = marks.filter(m => m === "self").length;
  const skipped = marks.filter(m => m === "skipped").length;
  return { scored, hits, stars, recorded, self, skipped };
}

function validResult(id:string, result:unknown) {
  if (!/^(toefl|ielts):speaking:\d+$/.test(id)) {
    return typeof result === "number" && Number.isInteger(result) && result >= 0 && result <= 3;
  }
  // Old speaking stars were awarded even for a completely skipped set.
  // They cannot establish practice or completion.
  if (!result || typeof result !== "object") return false;
  const { recorded, self, skipped, completed, when } = result as SpeakingResult;
  return [recorded, self, skipped].every(n => Number.isSafeInteger(n) && n >= 0)
    && recorded + self + skipped > 0 && typeof completed === "boolean" && Number.isFinite(when);
}

function loadResults(learner:string):SetResults | undefined {
  try {
    const data = JSON.parse(localStorage.getItem(setsKey(learner)) || "{}");
    return Object.fromEntries(Object.entries(data).filter(([id, value]) => validResult(id, value))) as SetResults;
  } catch {
    // Initial reads can happen while React is rendering another component.
    queueMicrotask(reportStorageFailure);
    return undefined;
  }
}

export const readResults = (learner:string):SetResults => loadResults(learner) ?? {};

export function saveResult(learner:string, id:string, marks:Mark[], current:SetResults):SetResults {
  // Another tab may have finished a set or cleared this learner's progress.
  const stored = loadResults(learner);
  const results = stored ?? { ...current };
  const previous = results[id];
  const { scored, stars, recorded, self, skipped } = summarize(marks);
  if (scored) {
    results[id] = Math.max(stars, typeof previous === "number" ? previous : 0);
  } else {
    const completed = (recorded + self > 0 && !skipped) || (typeof previous === "object" && previous.completed);
    results[id] = { recorded, self, skipped, completed, when:Date.now() };
  }
  // A failed read must never cause an unreadable save to be overwritten.
  if (!stored) return results;
  try {
    localStorage.setItem(setsKey(learner), JSON.stringify(results));
  } catch {
    reportStorageFailure();
  }
  return results;
}
