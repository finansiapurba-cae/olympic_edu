export type Triple = [string, string, string]; // Indonesian, English, Traditional Chinese
// Each page begins in the quiet gap before its sentence, in seconds.
export type StoryTrack = { file: string; pages: number[] };

export const genres = {
  comedy: ["Komedi", "Comedy", "喜劇"],
  adventure: ["Petualangan", "Adventure", "冒險"],
  friends: ["Persahabatan", "Friendship", "友情"],
  mystery: ["Misteri", "Mystery", "推理"],
  spooky: ["Seram ringan", "Spooky", "微恐怖"],
  nature: ["Alam", "Nature", "自然"],
  family: ["Keluarga", "Family", "家庭"],
  romance: ["Kasih sayang", "Caring for others", "關愛"],
} satisfies Record<string, Triple>;

export type Genre = keyof typeof genres;
type Question = [string, [string, string, string], number];
export type Story = {
  id: string; // Stable completion key suffix. English 0–3 predate the split into two libraries.
  genre: Genre;
  title: Triple;
  level: "A1" | "A2";
  englishAudio?: StoryTrack;
  // Originals have a cover plus a 3×3 sheet. Short stories each use one row of a 4×4 sheet.
  art: {sheet: string; cover: number; questions: [number, number]} | {sheet: string; row: number};
  lines: Triple[];
  quiz: [Question, Question];
};

// Pages are zero-based. The quizzes use separate poses so the illustrations don't reveal the answers.
export function storyFrame({art, lines, quiz}: Story, english: boolean, page: number) {
  const question = page - lines.length;
  if (question >= 0 && ("row" in art || question === quiz.length)) {
    // The last two rows contain the bee and red panda thinking, investigating and celebrating.
    const row = english ? 2 : 3;
    return { sheet: "en6", size: 4, tile: row * 4 + (question === quiz.length ? 3 : question) };
  }
  if ("row" in art) return {sheet: art.sheet, size: 4, tile: art.row * 4 + page};
  return {sheet: art.sheet, size: 3, tile: question < 0 ? page : art.questions[question]};
}
