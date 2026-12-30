import { reportStorageFailure } from "./storageHealth";
export const bandACount = 15;
export const practiceKey = (learner:string, index=0) => (index===0 ? "oe-band-a-v1:" : "oe-band-a-test"+(index+1)+":") + learner;
export const bandASelectionKey = (learner:string) => "oe-band-a-selection:"+learner;
export const englishKey = (learner:string, exam:"toefl"|"ielts") => "oe-"+exam+"-v1:"+learner;
export const englishSelectionKey = (learner:string, exam:"toefl"|"ielts") => "oe-"+exam+"-selection:"+learner;

/** Stars for the small topic sets of all three exams. */
export const setsKey = (learner:string) => "oe-topic-sets-v1:"+learner;

export function practiceKeys(learner: string) {
  return [
    ...Array.from({ length: bandACount }, (_, i) => practiceKey(learner, i)),
    bandASelectionKey(learner), setsKey(learner),
    englishKey(learner, "toefl"), englishKey(learner, "ielts"),
    englishSelectionKey(learner, "toefl"), englishSelectionKey(learner, "ielts"),
  ];
}

export function resetPractice(learner: string) {
  try {
    practiceKeys(learner).forEach(key => localStorage.removeItem(key));
    return true;
  } catch {
    reportStorageFailure();
    return false;
  }
}
