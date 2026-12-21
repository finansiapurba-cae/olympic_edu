import { memo } from "react";
import readings from "../data/pinyin.json";

const dictionary: Record<string, string> = readings;

// Use a full sentence for pronunciation lookup, but keep each reading attached
// to its own character. Punctuation, numbers and blanks consume no syllables.
export const Pinyin = memo(function Pinyin({ text, show, reading }: {
  text: string;
  show: boolean;
  reading?: string;
}) {
  const syllables = show ? (reading ?? dictionary[text])?.match(/\p{Script=Latin}+/gu) : null;
  if (!syllables?.length) return <span lang="zh-Hant">{text}</span>;
  let i = 0;
  return (
    <span lang="zh-Hant" className="annotated">
      {Array.from(text, (char, index) =>
        /\p{Script=Han}/u.test(char)
          ? <ruby key={index}>{char}<rt lang="zh-Latn" aria-hidden="true">{syllables[i++]}</rt></ruby>
          : char
      )}
    </span>
  );
});

export function PinyinSwitch({ active, toggle }: { active: boolean; toggle: () => void }) {
  return (
    <button type="button" className="reading-switch" aria-pressed={active} onClick={toggle}>
      Pinyin <span aria-hidden="true" />
    </button>
  );
}
