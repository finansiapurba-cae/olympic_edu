import { vocabulary } from "../data/bank/kosakata";
import { wordMeanings } from "../data/wordMeanings";
import readings from "../data/pinyin.json";

const meanings = new Map<string, [string, string]>();
for (const topics of Object.values(vocabulary)) {
  for (const [, , , words] of topics) {
    for (const [word, , id, en] of words) meanings.set(word, [id, en]);
  }
}
for (const [word, value] of Object.entries(wordMeanings)) meanings.set(word, value);
const longest = Math.max(...Array.from(meanings.keys(), word => word.length));
const dictionary: Record<string, string> = readings;

export type WordPart = { text: string; reading: string; meaning?: [string, string] };

// Keep compounds and idioms together. Take syllables from the full sentence
// so e.g. 種 in 種子 and 種 in 種在 retain their different pronunciations.
export function sentenceWords(text: string): WordPart[] {
  const syllables = dictionary[text]?.match(/\p{Script=Latin}+/gu) ?? [];
  let sound = 0;
  const parts: WordPart[] = [];
  for (let i = 0; i < text.length;) {
    let end = Math.min(i + longest, text.length);
    while (end > i + 1 && !meanings.has(text.slice(i, end))) end--;
    const word = text.slice(i, end);
    const length = word.match(/\p{Script=Han}/gu)?.length ?? 0;
    parts.push({
      text: word,
      reading: syllables.slice(sound, sound + length).join(" "),
      meaning: meanings.get(word),
    });
    i = end;
    sound += length;
  }
  return parts;
}
