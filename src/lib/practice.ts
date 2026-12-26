export const bandACount = 15;
export const practiceKey = (learner:string, index=0) => (index===0 ? "oe-band-a-v1:" : "oe-band-a-test"+(index+1)+":") + learner;
export const bandASelectionKey = (learner:string) => "oe-band-a-selection:"+learner;
export const englishKey = (learner:string, exam:"toefl"|"ielts") => "oe-"+exam+"-v1:"+learner;
export const englishSelectionKey = (learner:string, exam:"toefl"|"ielts") => "oe-"+exam+"-selection:"+learner;

/** Stars for the small topic sets of all three exams. */
export const setsKey = (learner:string) => "oe-topic-sets-v1:"+learner;

export function resetPractice(learner: string) {
  try {
    for(let i=0;i<bandACount;i++) localStorage.removeItem(practiceKey(learner,i));
    localStorage.removeItem(bandASelectionKey(learner));
    localStorage.removeItem(setsKey(learner));
    localStorage.removeItem(englishKey(learner,"toefl"));
    localStorage.removeItem(englishKey(learner,"ielts"));
    localStorage.removeItem(englishSelectionKey(learner,"toefl"));
    localStorage.removeItem(englishSelectionKey(learner,"ielts"));
  }
  catch { /* Storage may be disabled in private browsing. */ }
}
