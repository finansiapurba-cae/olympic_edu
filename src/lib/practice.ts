export const practiceKey = (learner: string) => "oe-band-a-v1:" + learner;

export function resetPractice(learner: string) {
  try { localStorage.removeItem(practiceKey(learner)); }
  catch { /* Storage may be disabled in private browsing. */ }
}
