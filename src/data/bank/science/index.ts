import type { Huruf, Kelas, Sains, Soal, Teks3, TeksSoal } from "../../../types";
import biology from "./biology";
import chemistry from "./chemistry";
import physics from "./physics";
import { scienceIdeas } from "./ideas";

export interface Concept { emoji: string; term: Teks3; clue: Teks3; ask: Teks3 }
export interface ScienceTopic { name: Teks3; concepts: Concept[] }

const sources = { bio: biology, kim: chemistry, fis: physics };
const prefixes = { bio: "B", kim: "H", fis: "P" };
const categories = { bio: "Biologi", kim: "Kimia", fis: "Fisika" };
const letters = ["A", "B", "C", "D"] as const;
const teks = ([id, en, zh]: string[]): Teks3 => ({ id, en, zh });

export function scienceTopics(subject: Sains, grade: Kelas): ScienceTopic[] {
  return sources[subject][grade].trim().split(/\n(?=# )/).map(block => {
    const [heading, ...rows] = block.split("\n");
    return {
      name: teks(heading.slice(2).split("|")),
      concepts: rows.map(row => {
        const [emoji, ...cells] = row.split("|");
        return { emoji, term: teks(cells.slice(0, 3)), clue: teks(cells.slice(3, 6)), ask: teks(cells.slice(6, 9)) };
      }),
    };
  });
}

const which = { id: "Mana yang cocok dengan petunjuk ini?", en: "Which one fits this clue?", zh: "哪一個符合這個提示？" };

/** Ten questions per topic: first five clues, then five everyday situations. */
export function science(subject: Sains, grade: Kelas): Soal[] {
  let number = 0;
  return scienceTopics(subject, grade).flatMap(({ name, concepts }, t) =>
    (["clue", "ask"] as const).flatMap((kind, k) => concepts.map((concept, i): Soal => {
      // The answer moves through all four places. One of the four other concepts sits out each time.
      const slot = (i * 3 + k * 2 + t + grade) % 4;
      const others = [1, 2, 3, 4].filter(step => step !== 1 + (i + k + t) % 4).map(step => concepts[(i + step) % 5]);
      const options = [...others.slice(0, slot), concept, ...others.slice(slot)];
      // Younger children also see a picture beside every choice.
      const label = (c: Concept, lang: keyof Teks3) => (grade < 3 ? c.emoji + " " : "") + c.term[lang];
      const text = (lang: keyof Teks3): TeksSoal => ({
        pertanyaan: kind === "clue" ? `${which[lang]}\n${concept.clue[lang]}` : concept.ask[lang],
        pilihan: Object.fromEntries(letters.map((h, n) => [h, label(options[n], lang)])) as Record<Huruf, string>,
        pembahasan: [
          `${concept.emoji} ${concept.term[lang]}${lang === "zh" ? "：" : ": "}${concept.clue[lang]}`,
          scienceIdeas[name.en][lang],
        ],
      });
      number++;
      return {
        id: `${prefixes[subject]}${grade}-${String(number).padStart(3, "0")}`,
        kelas: grade, mapel: subject, kategori: categories[subject], topik: name,
        tingkat: kind === "clue" ? "mudah" : "sedang", kunci: letters[slot],
        teks: { id: text("id"), en: text("en"), zh: text("zh") },
      };
    })));
}
