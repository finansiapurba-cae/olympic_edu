import { memo } from "react";
import readings from "../data/pinyin.json";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { zhuyin } from "../lib/zhuyin";
import { useReadingPreference } from "./ReadingPreference";

const dictionary: Record<string, string> = readings;

// Use a full sentence for pronunciation lookup, but keep each reading attached
// to its own character. Punctuation, numbers and blanks consume no syllables.
export const Pinyin = memo(function Pinyin({ text, show, reading }: {
  text: string;
  show: boolean;
  reading?: string;
}) {
  const {notation} = useReadingPreference();
  const raw = show ? (reading ?? dictionary[text])?.match(/\p{Script=Latin}+/gu) : null;
  const syllables = notation === "zhuyin" ? raw?.map(zhuyin) : raw;
  if (!syllables?.length) return <span lang="zh-Hant">{text}</span>;
  let i = 0;
  return (
    <span lang="zh-Hant" className="annotated">
      {Array.from(text, (char, index) =>
        /\p{Script=Han}/u.test(char)
          ? <ruby key={index}>{char}<rt lang={notation === "pinyin" ? "zh-Latn" : "zh-Bopo"} aria-hidden="true">{syllables[i++]}</rt></ruby>
          : char
      )}
    </span>
  );
});

export function PinyinSwitch({ active, toggle }: { active: boolean; toggle: () => void }) {
  const tr = translate(useBahasa().bahasa);
  const {notation, choose} = useReadingPreference();
  return (
    <span className="reading-tools">
      <button type="button" className="reading-switch" aria-pressed={active} onClick={toggle}>
        {tr("Bunyi", "Readings", "讀音")} <span aria-hidden="true" />
      </button>
      <select value={notation} aria-label={tr("Sistem pelafalan", "Pronunciation notation", "標音方式")}
        onChange={e => choose(e.target.value === "zhuyin" ? "zhuyin" : "pinyin")}>
        <option value="pinyin">{tr("Pinyin", "Pinyin", "拼音")}</option>
        <option value="zhuyin">{tr("Zhuyin", "Zhuyin", "注音")}</option>
      </select>
    </span>
  );
}
