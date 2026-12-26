import { englishMeanings } from "../data/englishMeanings";
import { languageTrails } from "../data/bank/languageTrails";
import type { WordPart } from "./wordLookup";

const dictionary = new Map(Object.entries(englishMeanings));
for(const topics of Object.values(languageTrails)) {
  for(const [,,,words] of topics) for(const [zh,,id,en] of words) {
    if(!dictionary.has(en)) dictionary.set(en,[id,zh]);
  }
}
const maxWords = Math.max(...Array.from(dictionary.keys(), key => key.split(" ").length));

// Search only adjacent words. Never match across punctuation, a gap, or a line break.
// Preserve the source spelling so the spoken text and visible sentence stay identical.
export function englishWords(text: string): WordPart[] {
  const parts: WordPart[] = [];
  const matches = Array.from(text.matchAll(/\b[A-Za-z]+(?:[’'-][A-Za-z]+)*\b/g));
  let cursor = 0;
  for (let i = 0; i < matches.length;) {
    const start = matches[i].index!;
    if (cursor < start) parts.push({text: text.slice(cursor, start), reading: ""});
    let last = i;
    for (let j = i + 1; j < Math.min(i + maxWords, matches.length); j++) {
      const previous = matches[j - 1];
      if (text.slice(previous.index! + previous[0].length, matches[j].index) !== " ") break;
      const phrase = text.slice(start, matches[j].index! + matches[j][0].length);
      if (dictionary.has(phrase.toLowerCase().replace(/’/g, "'"))) last = j;
    }
    cursor = matches[last].index! + matches[last][0].length;
    const word = text.slice(start, cursor);
    const key = word.replace(/’/g, "'");
    parts.push({text: word, reading: "", meaning: dictionary.get(key) ?? dictionary.get(key.toLowerCase())});
    i = last + 1;
  }
  if (cursor < text.length) parts.push({text: text.slice(cursor), reading: ""});
  return parts;
}
