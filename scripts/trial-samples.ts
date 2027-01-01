import { contextPictures, scienceScenes, vocabScenes } from "../src/data/pictureClues";
import { muatSoal } from "../src/data/bank";
import { susunJalur } from "../src/lib/jalur";
import { trialGrades, trialSubjects, type TrialSamples } from "../src/publicPages/trial";
import type { Kelas } from "../src/types";

// These prompts can be tried on a public page without a recording, a timer or a signed-in session.
const math = ["K1-079", "K2-001", "K3-001", "K4-025", "K5-001", "K6-004"];
const english = ["E1-001", "E2-048", "E3-095", "E4-047", "E5-065", "E6-035"];

export async function buildTrialSamples(): Promise<TrialSamples> {
  const table = {} as TrialSamples;
  for (const grade of trialGrades) {
    const row = {} as TrialSamples[Kelas];
    for (const subject of trialSubjects) {
      const bank = await muatSoal(grade, subject);
      const firstTopic = susunJalur(grade, bank)[0];
      const id = {mtk: math[grade - 1], eng: english[grade - 1], zh: `C${grade}-006`, bio: `B${grade}-006`}[subject];
      const question = firstTopic.soal.find(q => q.id === id);
      if (!question) throw new Error("Trial preview must belong to the first free topic: " + id);
      const {visual} = question;
      let picture: string | undefined;
      if (visual?.j === "hitung") picture = visual.grup.map((g: {e: string; n: number}) => Array(g.n).fill(g.e).join(" ")).join(" ");
      if (visual?.j === "posisi" && visual.p === "next to") picture = visual.a + " " + visual.b;
      if (visual?.j === "gambar") picture = visual.e.join(" ");
      if (subject === "bio") picture = scienceScenes[question.topik.en][0].replaceAll(">", " → ");
      if (subject === "zh") {
        const line = question.teks.zh.pertanyaan.split("\n").pop() ?? "";
        picture = contextPictures(line).map(detail => detail.icon).join("  ") || vocabScenes[question.topik.en][0].replaceAll(">", " → ");
      }
      // These written English clues also have context illustrations in QuestionVisual.
      if (id === "E5-065") picture = "🛤️  🚉";
      if (id === "E6-035") picture = "🤢  🍽️";
      if (visual?.j === "kelompok") picture = visual.grup.flatMap((g: {n: number; isi: number; titik: string; e: string}) =>
        Array(g.n).fill(g.e + " × " + g.isi + " " + g.titik)).join("  ");
      if (visual?.j === "pp") picture = "▭  " + visual.p + " " + visual.satuan + " × " + visual.l + " " + visual.satuan;
      if (visual?.j === "pecahan") picture = visual.bar.map((bar: {a: number; b: number; sembunyi?: boolean}) =>
        bar.sembunyi ? "□".repeat(bar.b) : "■".repeat(bar.a) + "□".repeat(bar.b - bar.a)).join("  =  ");
      if (visual?.j === "balok") picture = "📦  " + [visual.p, visual.l, visual.t].join(" × ") + " " + visual.satuan;
      if (visual?.j === "lingkaran") picture = "⌀ " + visual.d + " " + visual.satuan;
      row[subject] = {id, topic: question.topik, answer: question.kunci, text: question.teks, picture};
    }
    table[grade] = row;
  }
  return table;
}
