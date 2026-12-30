export type Triple = [string, string, string]; // Indonesian, English, Traditional Chinese
// Original MP3 cue points in seconds, one per recorded sentence.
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
export type StoryClue = {
  // Book page numbers are one-based. Use 0 for a neutral pose when the art gives away a detail.
  look: number;
  page: number;
  skill: "recall" | "sequence" | "inference";
  icons?: Triple;
  why?: Triple;
};
export type StoryQuestion = [prompt:string, options:Triple, answer:number, clue:StoryClue];
export type Story = {
  id: string; // Stable completion key suffix. English 0–3 predate the split into two libraries.
  genre: Genre;
  title: Triple;
  level: "A1" | "A2";
  englishAudio?: StoryTrack;
  // Two close-ups with their own visual detail extend the four-panel stories.
  art: {sheet: string; cover: number; questions: [number, number]} | {sheet: string; row: number; details:[string,string]};
  lines: Triple[];
  quiz: StoryQuestion[];
};

// Preserve the original recording and its quiet gaps. The two close-ups in
// expanded stories use the device voice in between recorded sentences.
export function storyAudioCues(story: Story) {
  const track = story.englishAudio;
  if (!track || !("row" in story.art)) return track;
  const [first, second, third, last] = track.pages;
  return { file: track.file, pages: [first, null, second, third, null, last] };
}

export const series: { title: Triple; books:string[] }[] = [
  { title:["Misteri Pukul Sembilan", "The Nine O’Clock Mystery", "九點鐘的謎團"], books:["bedtime-book", "1", "attic"] },
  { title:["Buku Tiga Sahabat", "The Shared Notebook", "三個朋友的本子"], books:["blue-umbrella", "tall-flower", "pond-moon"] },
];

export function storyFrame({art, lines, quiz}: Story, english: boolean, page: number) {
  const question = page - lines.length;
  if (question >= 0) {
    const look = quiz[question]?.[3].look;
    if (look) page = look - 1;
    else if ("questions" in art && question < art.questions.length) {
      return { sheet:art.sheet, size:3, tile:art.questions[question] };
    } else {
      const row = english ? 2 : 3;
      return {sheet:"en6", size:4, tile:row * 4 + (question === quiz.length ? 3 : question % 3)};
    }
  }
  if ("row" in art) {
    const shot = [0, 0, 1, 2, 2, 3][page];
    const detail = page === 1 ? art.details[0] : page === 4 ? art.details[1] : undefined;
    return {sheet:art.sheet, size:4, tile:art.row*4 + shot, detail};
  }
  return {sheet: art.sheet, size: 3, tile: page};
}
