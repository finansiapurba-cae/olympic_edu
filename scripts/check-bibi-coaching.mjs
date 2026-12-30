import assert from "node:assert/strict";
import { createServer } from "vite";

const vite = await createServer({
  configFile: false, server: { middlewareMode: true, hmr: false, watch: null }, appType: "custom",
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const { coachTip, coachSteps } = await vite.ssrLoadModule("/src/lib/bibiCoach.ts");
  const { example, recall } = await vite.ssrLoadModule("/src/lib/bibiPractice.ts");
  const { muatSoal } = await vite.ssrLoadModule("/src/data/bank/index.ts");
  const { susunJalur } = await vite.ssrLoadModule("/src/lib/jalur.ts");
  const { checkTurn, newDraft } = await vite.ssrLoadModule("/src/lib/lessonDraft.ts");
  const [first] = susunJalur(1, await muatSoal(1));
  const counting = first.simpul[0].soal;
  assert.equal(coachTip(counting[0], "en"), "Touch each flower once. Have you checked the second row?");
  assert.doesNotMatch(example(counting[0], counting, "en"), /balloon|🎈|\b9\b/);
  assert.match(coachTip(counting[4], "en"), /79.*left/);
  assert.doesNotMatch(coachTip(counting[4], "en"), /78/);
  let draft = newDraft(counting);
  for (let i=0; i<4; i++) draft = checkTurn(draft, counting[i].kunci, true, true, undefined, 0);
  assert.equal(draft.pending[0], "K1-058");
  const after = checkTurn({ ...draft, warmUp: 3 }, counting[4].kunci, true, true, undefined, 0);
  assert.equal(after.pending[0], counting[5].id);
  assert.equal(after.first.length,5);

  let total = 0, bonus = 0;
  const examples = new Map();
  for (const subject of ["mtk", "eng", "zh", "bio", "kim", "fis"]) {
    for (let grade=1; grade<=6; grade++) {
      const bank = await muatSoal(grade, subject);
      let extra = 0;
      for (const unit of susunJalur(grade,bank)) {
        for (const { soal } of unit.simpul.filter(step => step.jenis === "pelajaran")) {
          for (const [i,q] of soal.entries()) {
            total++;
            for (const lang of ["id","en","zh"]) {
              const clue = coachTip(q,lang);
              const steps = coachSteps(q,lang);
              const sample = example(q,soal,lang);
              if (lang === "en") {
                if (!examples.has(subject)) examples.set(subject, new Set());
                examples.get(subject).add(sample);
                if (subject === "zh") {
                  const word = sample.split("\n")[1]?.split(" · ")[0];
                  assert(word && !soal.some(item => item.teks.en.pilihan[item.kunci] === word), `${q.id} · ${word}`);
                }
                if (i === 1 && ["zh","bio","kim","fis"].includes(subject)) {
                  const review = example(q,soal,lang,[soal[0].id]);
                  assert(review.includes(soal[0].teks.en.pembahasan[0]), `${q.id} · ${review}`);
                }
                if (q.topik.en === "Simple past: irregular verbs") assert.match(sample, /yesterday.*hid/i);
                if (q.topik.en === "Pronouns: my, your, his, her") assert.match(sample, /my raft.*\n.*your raft/);
              }
              const task = i > 0 && recall(q,soal.slice(0,i),lang);
              assert(steps.length >= 2, q.id);
              const parts = [clue, sample, ...steps];
              if (task) {
                if (lang === "en") { extra++; bonus++; }
                assert.notEqual(task.correct.toLowerCase(),task.other.toLowerCase(),q.id);
                parts.push(task.prompt,task.reason,task.correct,task.other);
              }
              for (const part of parts) {
                assert(typeof part === "string" && part.trim(), `${q.id} · ${lang} · ${part}`);
                assert.doesNotMatch(part,/NaN|undefined|\[object Object\]/, q.id + " " + part);
              }
              assert(!soal.some(other => sample === other.teks[lang].pertanyaan),q.id);
              if (q.topik.en === "Statistics") {
                assert.doesNotMatch(clue,/mean is total/i);
              }
            }
          }
        }
      }
      assert(extra > 0, `No bonus tasks for ${subject}, grade ${grade}`);
    }
  }
  for (const [subject,minimum] of Object.entries({zh: 66, eng: 35, fis: 5, kim: 5, bio: 5})) {
    assert(examples.get(subject).size >= minimum, subject + " " + examples.get(subject).size);
  }
  console.log("Distinct examples", Object.fromEntries([...examples].map(([k,v]) => [k,v.size])));
  console.log("Validated coaching in 3 languages for", total, "questions and", bonus, "eligible bonus prompts.");
} finally { await vite.close(); }
