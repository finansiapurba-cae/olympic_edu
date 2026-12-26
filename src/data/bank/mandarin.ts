import type { Huruf, Kelas, Soal, TeksSoal } from "../../types";
import { vocabulary } from "./kosakata";
import { languageTrails } from "./languageTrails";

// Keep option order reproducible so teacher reports can reconstruct A–D from an ID.
function options(words: string[], answer: string, seed: number) {
  const choices = words.filter((w) => w !== answer);
  for (let i = choices.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  const index = (seed >>> 16) % 4;
  choices.length = 3; // Three distractors and the target. Keep historical A–D positions.
  choices.splice(index, 0, answer);
  const [A, B, C, D] = choices;
  return { kunci: "ABCD"[index] as Huruf, pilihan: { A, B, C, D } };
}

export function mandarin(kelas: Kelas): Soal[] {
  return vocabulary[kelas].flatMap(([id, en, zh, words], topic) =>
    words.flatMap(([word, pinyin, indonesia, english, sentence], i) =>
      [false, true].map((context): Soal => {
        const number = topic * 10 + (context ? 5 : 0) + i + 1;
        const { kunci, pilihan } = options(words.map(([w]) => w), word, kelas * 100 + number);
        const example = sentence.replace("＿", word);
        const text = (prompt: string, meaning: string): TeksSoal => ({
          pertanyaan: prompt,
          pilihan,
          pembahasan: [[word, pinyin, meaning].filter(Boolean).join(" · "), example],
        });
        return {
          id: `C${kelas}-${String(number).padStart(3, "0")}`,
          kelas, mapel: "zh", kategori: "繁體中文", topik: { id, en, zh },
          extension:languageTrails[kelas].some(([title])=>title===id),
          tingkat: context ? "sedang" : "mudah",
          kunci, suara: context ? example : word, suaraAkhir: context,
          teks: {
            id: text(context ? `Yuk, lengkapi kalimatnya! Mana yang artinya “${indonesia}”?\n${sentence}` : `Yang mana tulisan Mandarinnya “${indonesia}”?`, indonesia),
            en: text(context ? `Fill the gap with the word for “${english}”.\n${sentence}` : `Which word means “${english}”?`, english),
            zh: text(context ? `選出適合填入空格的詞語。\n${sentence}` : `哪個詞的讀音是「${pinyin}」？`, ""),
          },
        };
      })
    )
  );
}
