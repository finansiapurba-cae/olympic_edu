import assert from "node:assert/strict";
import { createServer } from "vite";

// Load the same TypeScript modules and lazy JSON imports used by the browser.
const vite = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] },
  appType: "custom",
});
try {
  const { muatSoal, mapelDariId } = await vite.ssrLoadModule("/src/data/bank/index.ts");
  const { susunJalur, jalurBaru, selesaikanSimpul, simpulKini, soalUjian } = await vite.ssrLoadModule("/src/lib/jalur.ts");
  const { progresBaru, catatJawaban } = await vite.ssrLoadModule("/src/lib/progres.ts");
  const { mandarin } = await vite.ssrLoadModule("/src/data/bank/mandarin.ts");
  const { vocabulary } = await vite.ssrLoadModule("/src/data/bank/kosakata.ts");
  const { reading, listening } = await vite.ssrLoadModule("/src/data/tocfl.ts");
  const { stories } = await vite.ssrLoadModule("/src/data/stories.ts");
  for (const section of [listening,reading]) {
    assert.equal(section.length,50);
    for (const q of section) {
      assert(q.choices[q.answer] && q.clue);
      assert.equal(q.choices.length,q.part===8 ? 6 : [4,9].includes(q.part) ? 4 : 3);
      assert.equal(new Set(q.choices).size, q.choices.length);
      if (section === listening) assert(q.audio);
      else assert(q.text || q.image);
      if (q.spokenOptions) assert(q.choices.every((choice)=>q.audio.includes(choice)));
    }
  }
  for (const story of stories) {
    assert(story.lines.every((line)=>line.length===4 && line.every(Boolean)));
    for (const [question,options,answer] of story.quiz) assert(question && options[answer]);
  }
  console.log("Checked 100 Band A practice questions and four illustrated stories.");
  const ids = new Set();
  const nodes = new Set();
  for (let grade = 1; grade <= 6; grade++) {
    let path = jalurBaru();
    let progress = progresBaru();
    for (const subject of ["mtk", "zh", "eng"]) {
      const bank = await muatSoal(grade, subject);
      if (subject === "zh") {
        assert.deepEqual(bank, mandarin(grade));
        assert.equal(bank.length, 60);
      }
      for (const question of bank) {
        assert.equal(question.kelas, grade);
        assert.equal(mapelDariId(question.id), subject);
        assert(!ids.has(question.id), question.id);
        ids.add(question.id);
        if (subject !== "zh") continue;
        for (const locale of ["id", "en", "zh"]) {
          const { pertanyaan, pilihan, pembahasan } = question.teks[locale];
          const answer = pilihan[question.kunci];
          assert.equal(new Set(Object.values(pilihan)).size, 4);
          assert(answer && pembahasan[0].startsWith(answer + " · "));
          assert(pembahasan[1].includes(answer));
          if (question.suaraAkhir) {
            assert.equal(pertanyaan.split("＿").length, 2);
            assert(pertanyaan.replace("＿", answer).endsWith(question.suara));
          } else {
            assert.equal(question.suara, answer);
          }
        }
      }
      progress = catatJawaban(progress, bank[0], true, "ulang", "");
      const units = susunJalur(grade, bank);
      if (subject === "zh") assert.equal(units.length, vocabulary[grade].length);
      for (const unit of units) {
        const lessons = unit.simpul.filter((s) => s.jenis === "pelajaran");
        assert(lessons.length >= 2 && lessons.length <= 4);
        if (subject === "zh") {
          assert.deepEqual(lessons.map((s) => s.soal.length), [5, 5]);
          assert(lessons[0].soal.every((q) => !q.suaraAkhir));
          assert(lessons[1].soal.every((q) => q.suaraAkhir));
          assert.equal(soalUjian(unit).length, 8);
        }
        for (const step of unit.simpul) {
          assert(!nodes.has(step.id), step.id);
          nodes.add(step.id);
          assert.equal(simpulKini(units, path), step.id);
          path = selesaikanSimpul(path, step.id, 10);
        }
      }
      assert.equal(simpulKini(units, path), null);
    }
    for (const prefix of ["", "C", "E"]) {
      assert.deepEqual(progress.perKelas[prefix + grade], { dijawab: 1, benar: 1 });
    }
  }
  console.log(`Checked ${ids.size} unique questions and ${nodes.size} steps across six grades, including legacy English records.`);
} finally {
  await vite.close();
}
