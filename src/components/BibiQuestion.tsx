import TimoSource from "./TimoSource";
import { useEffect, useState } from "react";
import { answerSound } from "./AnswerSound";
import { useBahasa } from "../i18n";
import { labels, translate } from "../lib/bibi";
import { coachSteps } from "../lib/bibiCoach";
import type { Huruf, Soal } from "../types";
import MathText from "./MathText";
import SentenceEnglish, { hasSentenceGap } from "./SentenceEnglish";
import { Pinyin, readingAllowed } from "./Pinyin";
import { ReadingPrompt, ReadingText } from "./ReadingPreference";
import WordSentence from "./WordSentence";
import EnglishPrompt, { EnglishAnswer } from "./EnglishPrompt";
import { Pictograms } from "./Picture";
import QuestionVisual from "./QuestionVisual";
import { hasRecording, prepareRecordings } from "../lib/mandarinAudio";
import { sebutPilihan, ucapkan } from "./Suara";
import Ikon from "./Ikon";

export function Speak({ text, chinese = true }: { text: string; chinese?: boolean }) {
  const { t } = useBahasa();
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [text]);
  if (!("speechSynthesis" in window) && !(chinese && hasRecording(text))) return null;
  return <><button type="button" className="bee-speak" aria-label={t.suaraDengar} onClick={() => {
    setFailed(false);
    ucapkan(text, false, chinese, () => setFailed(true));
  }}>
    <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">
      <path fill="currentColor" d="M3 8h5l5-5v18l-5-5H3z" />
      <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M16 8q4 4 0 8M19 5q6 7 0 14" />
    </svg>
  </button>{failed && <small role="status" className="speak-failed">{t.tanpaSuara}</small>}</>;
}

export function Explanation({ q, pinyin, standalone }: { q: Soal; pinyin: boolean; standalone?: boolean }) {
  const { bahasa } = useBahasa();
  const text = q.teks[bahasa];
  if (q.mapel === "zh") {
    const word = q.kata ?? text.pilihan[q.kunci];
    const meaning = q.teks[bahasa === "id" ? "id" : "en"].pembahasan[0].split(" · ")[2];
    return <div className="bee-word">
      <strong><WordSentence show={pinyin} text={word} /> · {meaning} <Speak text={word} /></strong>
      <div><WordSentence show={pinyin} text={text.pembahasan[1]} /> <Speak text={text.pembahasan[1]} /></div>
      {(standalone || !hasSentenceGap(q)) && <SentenceEnglish q={q} answered />}
    </div>;
  }
  if (q.mapel === "eng") return <div className="bee-word">
    <strong><EnglishAnswer question={q} /> <Speak text={q.suara || text.pilihan[q.kunci]} chinese={false} /></strong>
    {coachSteps(q, bahasa).map((step,i) => <p key={i}>{bahasa === "en" || q.teks.en.pembahasan.includes(step) ?
      <WordSentence english text={step} /> : step}</p>)}
  </div>;
  return <ol className="bee-steps">{coachSteps(q, bahasa).map((step, i) =>
    <li key={i}><MathText text={step} /></li>)}</ol>;
}

export default function BibiQuestion({ q, choose, pinyin, pick, lookup = true, picture = true }: {
  q: Soal;
  choose: (h: Huruf) => void;
  pinyin: boolean;
  pick?: Huruf;
  lookup?: boolean;
  /** false keeps the helping picture away until the answer is in */
  picture?: boolean;
}) {
  const { bahasa, t } = useBahasa();
  const tr = translate(bahasa);
  const text = q.teks[bahasa];
  const [instruction, gap] = text.pertanyaan.split("\n");
  const chinese = q.mapel === "zh";
  useEffect(() => {
    if (chinese) prepareRecordings([...labels.map(h => text.pilihan[h]), q.suara ?? ""]);
  }, [chinese, q, text]);
  return (
    <div className="bee-question">
      <TimoSource pack={q.paket} question={q.id} />
      <div className="bee-prompt">
        {q.mapel === "eng" && lookup ? <EnglishPrompt question={q} checked={!!pick} /> :
          q.pola === "gambar" ? instruction :
          q.pola === "baca" ? <>{instruction}<br/><Pinyin text={gap} show={pinyin && readingAllowed(q, bahasa, !!pick)} /></> :
          chinese && gap ? <>{instruction}<br/>{lookup ? <WordSentence text={gap} show={pinyin} /> :
          <Pinyin text={gap} show={pinyin} />}</> : chinese && bahasa === "zh" ? <ReadingPrompt text={text.pertanyaan} /> : <MathText text={text.pertanyaan} />}
        {!q.suaraAkhir && q.suara && <Speak text={q.suara} chinese={chinese} />}
      </div>
      {hasSentenceGap(q) && <SentenceEnglish q={q} answered={!!pick} />}
      {(picture || pick || q.pola === "gambar") && <QuestionVisual soal={q} revealed={!!pick} lookup={lookup && q.mapel === "eng"} />}
      <div role="group" aria-label={t.pilihanJawaban} className="bee-answers">
        {labels.map(h => {
          const correct = pick && h === q.kunci;
          const wrong = pick === h && !correct;
          return <button type="button" disabled={!!pick} className={correct ? "hit" : wrong ? "miss" : ""}
            key={h} onClick={() => {answerSound(h===q.kunci); choose(h); sebutPilihan(q, text.pilihan[h], true);}}>
            <b>{h}</b>
            {q.pola === "baca" && bahasa === "zh" ? <ReadingText value={text.pilihan[h]} /> :
              chinese ? <Pinyin text={text.pilihan[h]} show={pinyin && readingAllowed(q, bahasa, !!pick)} /> : q.mapel ? <Pictograms text={text.pilihan[h]} /> : <MathText text={text.pilihan[h]} />}
            {(correct || wrong) && <span aria-label={correct ? tr("Benar","Correct","答對") : tr("Salah","Incorrect","答錯")}>
              <Ikon nama={correct ? "centang" : "silang"} className="h-4 w-4" tebal={3} />
            </span>}
          </button>;
        })}
      </div>
    </div>
  );
}
