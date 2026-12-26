import type { Soal } from "../types";
import { useBahasa } from "../i18n";
import WordSentence, { WordHint } from "./WordSentence";

// Listening answers may be pictures or translated labels in the learner's language.
export function EnglishAnswer({ question }: { question: Soal }) {
  const { bahasa } = useBahasa();
  const answer = question.teks[bahasa].pilihan[question.kunci];
  const original = question.teks.en.pilihan[question.kunci];
  if (answer === original && /[a-z]/i.test(original)) return <WordSentence english text={answer} />;
  return <>{answer}{question.suara && <> · <WordSentence english text={question.suara} /></>}</>;
}

export default function EnglishPrompt({ question, checked, hint = false }: {
  question: Soal; checked: boolean; hint?: boolean;
}) {
  const { bahasa } = useBahasa();
  const source = question.teks.en.pertanyaan;
  const prompt = question.teks[bahasa].pertanyaan;

  // When identifying a word or number is the task, its meaning is feedback.
  if (!checked && /^(Which picture shows |Which number is |".+" is the number |Which spelling of )/.test(source)) {
    return <>{prompt}</>;
  }

  // Keep translated instructions separate from the English exercise after the colon.
  const exercise = source.match(/^(?:Complete(?: the sentence)?|Read the (?:text|story) and answer): (.+)$/)?.[1];
  if (exercise && prompt.endsWith(exercise)) {
    return <>{prompt.slice(0, -exercise.length)}<WordSentence english text={exercise} />
      {hint && !checked && <span className="block"><WordHint /></span>}
    </>;
  }
  if (source === prompt) return <WordSentence english text={prompt} />;

  // These instructions have no English material in the translated interface.
  if (/^(Listen |What is this in English|Find the English word|Which spelling is correct for )/.test(source)) {
    return <>{prompt}</>;
  }
  return <>{prompt}<span className="english-example"><WordSentence english text={source} /></span></>;
}
