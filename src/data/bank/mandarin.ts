import type { Bahasa, Huruf, Kelas, PolaMandarin, Soal, TeksSoal } from "../../types";
import { addReadings } from "../../lib/readings";
import { latihan } from "./kalimat";
import kalimatPinyin from "./kalimatPinyin.json";
import { vocabulary } from "./kosakata";
import { languageTrails } from "./languageTrails";
import grade1 from "./translation1.json";
import grade2 from "./translation2.json";
import grade3 from "./translation3.json";
import grade4 from "./translation4.json";
import grade5 from "./translation5.json";
import grade6 from "./translation6.json";

// Keep translations with the lazy Mandarin bank. A shuffled choice order never changes the sentence.
const englishByPrompt: Record<Kelas, Record<string, string>> = {
  1: grade1, 2: grade2, 3: grade3, 4: grade4, 5: grade5, 6: grade6,
};

addReadings(kalimatPinyin);

const next = (seed: number) => (Math.imul(seed, 1664525) + 1013904223) >>> 0;

// Keep option order reproducible so teacher reports can reconstruct A–D from an ID.
function options(words: string[], answer: string, seed: number) {
  const choices = words.filter((w) => w !== answer);
  for (let i = choices.length - 1; i > 0; i--) {
    seed = next(seed);
    const j = seed % (i + 1);
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  const index = (seed >>> 16) % 4;
  choices.length = 3; // Three distractors and the target. Keep historical A–D positions.
  choices.splice(index, 0, answer);
  const [A, B, C, D] = choices;
  return { kunci: "ABCD"[index] as Huruf, pilihan: { A, B, C, D } };
}

/** Wrong orders of a cut-up sentence, for places that show it with four choices. The first tile is always given. */
function wrongOrders(tiles: string[], seed: number) {
  const right = tiles.join("");
  const orders = new Set<string>();
  while (orders.size < 3) {
    const mixed = [...tiles];
    for (let i = mixed.length - 1; i > 1; i--) {
      seed = next(seed);
      const j = 1 + (seed >>> 8) % i;
      [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
    }
    if (mixed.join("") !== right) orders.add(mixed.join(""));
  }
  return [...orders];
}

/** Two original questions for each word. Their IDs and content belong to learners' saved progress. */
function dasar(kelas: Kelas): Soal[] {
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
          englishSentence: englishByPrompt[kelas][sentence],
          kunci, suara: context ? example : word, suaraAkhir: context, kata: word,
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

const KODE: Record<PolaMandarin, string> = { dialog: "D", gambar: "G", baca: "B", dengar: "L", susun: "S" };

/** The same words again in other shapes, so that a lesson can ask something different each time. */
function tambahan(kelas: Kelas): Soal[] {
  return vocabulary[kelas].flatMap(([id, en, zh, words], topic) =>
    words.flatMap(([word, pinyin, indonesia, english, sentence], i) => {
      const [gap, cut, artiId, artiEn, picture] = latihan[kelas][topic][i];
      const example = sentence.replace("＿", word);
      const filled = gap.replace("＿", word);
      const end = cut.slice(-1);
      const tiles = cut.slice(0, -1).split(" ");
      const whole = tiles.join("");
      const make = (pola: PolaMandarin, prompts: Record<Bahasa, string>, choices: Record<Bahasa, [string[], string]>, contoh: string, more: Partial<Soal>): Soal => {
        const nomor = topic * 10 + i + 1;
        const seed = kelas * 1000 + nomor * 7 + KODE[pola].charCodeAt(0);
        const text = (lang: Bahasa, meaning: string): TeksSoal => ({
          pertanyaan: prompts[lang],
          pilihan: options(choices[lang][0], choices[lang][1], seed).pilihan,
          pembahasan: [[word, pinyin, meaning].filter(Boolean).join(" · "), contoh],
        });
        return {
          id: `C${kelas}-${KODE[pola]}${String(nomor).padStart(3, "0")}`,
          kelas, mapel: "zh", kategori: "繁體中文", topik: { id, en, zh },
          extension: languageTrails[kelas].some(([title]) => title === id),
          tingkat: pola === "dialog" || pola === "susun" ? "sedang" : "mudah",
          kunci: options(choices.id[0], choices.id[1], seed).kunci,
          englishSentence: pola === "susun" ? artiEn : englishByPrompt[kelas][pola === "dialog" ? gap : sentence],
          kata: word, pola, ...more,
          teks: { id: text("id", indonesia), en: text("en", english), zh: text("zh", "") },
        };
      };
      const same = (list: string[], answer: string): Record<Bahasa, [string[], string]> => ({ id: [list, answer], en: [list, answer], zh: [list, answer] });
      const kata = same(words.map(([w]) => w), word);
      const out = [
        make("dialog", {
          id: `Baca dulu, lalu pilih kata yang hilang.\n${gap}`,
          en: `Read it, then pick the missing word.\n${gap}`,
          zh: `讀一讀，選出空格裡少了哪個詞語。\n${gap}`,
        }, kata, filled, { suara: filled, suaraAkhir: true }),
        make("baca", {
          id: `Apa arti kata ini?\n${word}`,
          en: `What does this word mean?\n${word}`,
          zh: `這個詞語怎麼讀？\n${word}`,
        }, { id: [words.map((w) => w[2]), indonesia], en: [words.map((w) => w[3]), english], zh: [words.map((w) => w[1]), pinyin] },
        example, { suara: word, suaraAkhir: false }),
        make("dengar", {
          id: "Dengarkan baik-baik. Kata mana yang kamu dengar?",
          en: "Listen closely. Which word do you hear?",
          zh: "仔細聽，選出你聽到的詞語。",
        }, kata, example, { suara: word, suaraAkhir: false }),
        make("susun", {
          id: `Susun kata-katanya menjadi kalimat ini:\n“${artiId}”`,
          en: `Put the words in order to say:\n“${artiEn}”`,
          zh: "把詞語排成通順的句子。",
        }, same([whole, ...wrongOrders(tiles, kelas * 1000 + topic * 10 + i)].map((x) => x + end), whole + end), whole + end, { suara: whole + end, suaraAkhir: true, susunan: tiles }),
      ];
      if (picture) out.push(make("gambar", {
        id: `Kata mana yang cocok dengan gambar ini?\n${picture}`,
        en: `Which word matches this picture?\n${picture}`,
        zh: `哪個詞語符合這張圖片？\n${picture}`,
      }, kata, example, { suara: word, suaraAkhir: true }));
      return out;
    })
  );
}

export const mandarin = (kelas: Kelas): Soal[] => [...dasar(kelas), ...tambahan(kelas)];
