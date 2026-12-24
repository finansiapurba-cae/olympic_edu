export const practiceKey = (learner: string) => "oe-band-a-v1:" + learner;
export const englishKey = (learner:string, exam:"toefl"|"ielts") => "oe-"+exam+"-v1:"+learner;
export const englishSelectionKey = (learner:string, exam:"toefl"|"ielts") => "oe-"+exam+"-selection:"+learner;

export function resetPractice(learner: string) {
  try {
    localStorage.removeItem(practiceKey(learner));
    localStorage.removeItem(englishKey(learner,"toefl"));
    localStorage.removeItem(englishKey(learner,"ielts"));
    localStorage.removeItem(englishSelectionKey(learner,"toefl"));
    localStorage.removeItem(englishSelectionKey(learner,"ielts"));
  }
  catch { /* Storage may be disabled in private browsing. */ }
}
