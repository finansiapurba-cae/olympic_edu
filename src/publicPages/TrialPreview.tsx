import { useState } from "react";
import MathText from "../components/MathText";
import type { Bahasa, Huruf, Kelas } from "../types";
import { parentCopy } from "./copy";
import type { TrialSamples, TrialSubject } from "./trial";

export const trialLabels = {
  id: { subject: "Mata pelajaran", science: "Sains · Biologi", free: "Topik pertama gratis di setiap kelas dan mata pelajaran. Progres tersimpan di browser ini.", correct: "Benar!", retry: "Belum tepat. Coba lagi atau buka pembahasannya." },
  en: { subject: "Subject", science: "Science · Biology", free: "The first topic in every grade and subject is free. This browser saves your progress.", correct: "That's right!", retry: "Try again, or open the explanation." },
  zh: { subject: "科目", science: "自然科學 · 生物", free: "每個年級、每門科目的第一個主題都能免費體驗。學習進度會儲存在這個瀏覽器。", correct: "答對了！", retry: "再試一次，或打開解說看看。" },
};

export function TrialPreview({ sample, language, grade, subjectLabel }: {
  sample: TrialSamples[Kelas][TrialSubject]; language: Bahasa; grade: Kelas; subjectLabel: string;
}) {
  const c = parentCopy[language];
  const labels = trialLabels[language];
  const question = sample.text[language];
  const [pick, setPick] = useState<Huruf | null>(null);
  return <section className="parent-card parent-sample" id="trial-preview" aria-labelledby="trial-preview-heading">
    <h2 id="trial-preview-heading">{c.sample}</h2>
    <p className="sample-level">{c.grade(grade)} · {subjectLabel}</p>
    <fieldset>
      <legend className="sample-question"><MathText text={question.pertanyaan}/></legend>
      {sample.picture && <div className="trial-picture">{sample.picture}</div>}
      <div className="trial-answers">{(["A", "B", "C", "D"] as const).map(letter =>
        <label key={letter}>
          <input type="radio" name="trial-sample-answer" value={letter} checked={pick === letter} onChange={() => setPick(letter)}/>
          <b>{letter}</b> <MathText text={question.pilihan[letter]}/>
        </label>
      )}</div>
    </fieldset>
    <p className="trial-feedback" role="status">{pick && (pick === sample.answer ? labels.correct : labels.retry)}</p>
    <details><summary>{c.answer}</summary>
      <p><b>{sample.answer}. <MathText text={question.pilihan[sample.answer]}/></b></p>
      {question.pembahasan.map((step, i) => <p key={i}><MathText text={step}/></p>)}
    </details>
  </section>;
}
