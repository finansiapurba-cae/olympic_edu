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
  const { susunJalur, semuaSoal, pilihSoal, SOAL_MANDARIN } = await vite.ssrLoadModule("/src/lib/jalur.ts");
  const { checkTurn, newDraft, restoreDraft, draftQuestion, retryVariant, tileOrder, shuffleTiles } = await vite.ssrLoadModule("/src/lib/lessonDraft.ts");
  const { beginCountCoach, countPicture, finishCountCoach, freshPicture } = await vite.ssrLoadModule("/src/lib/countingCoach.ts");
  const [first] = susunJalur(1, await muatSoal(1));
  const counting = first.simpul[0].soal;
  for (const q of counting.slice(0, 4)) {
    const original = countPicture(q);
    assert.ok(original);
    const fresh = freshPicture(q, original);
    assert.notEqual(fresh.count, original.count);
    assert.notEqual(fresh.icon, original.icon);
    assert.equal(new Set(fresh.options).size, 4);
    assert(fresh.options.includes(fresh.count));
    const miss = checkTurn(newDraft([q]), "A", false, true, undefined, 15);
    const hint = beginCountCoach(miss, q, original.count + 1);
    assert.deepEqual(restoreDraft(JSON.parse(JSON.stringify(hint)), [q]).draft, JSON.parse(JSON.stringify(hint)));
    assert.equal(finishCountCoach(hint, 30), hint);
    const invalidMarks = {...hint, countCoach: {...hint.countCoach, marks:[original.count]}};
    assert.equal(restoreDraft(invalidMarks, [q]).draft.countCoach, undefined);
    const result = finishCountCoach({...hint, countCoach:{...hint.countCoach,phase:"solved"}}, 40);
    assert.deepEqual(result.first, miss.first);
    assert.deepEqual(result.pending, []);
    assert.equal(result.finish.result, "selesai");
  }
  assert.equal(countPicture(counting[4]),undefined);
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

  const reload = d => JSON.parse(JSON.stringify(d));
  function testMandarinDraw(pool, reserve) {
    const chosen = pilihSoal(pool.filter(q => q.pola !== "dengar"), {});
    assert.equal(chosen.length, SOAL_MANDARIN);
    const prior = newDraft(chosen);
    const miss = chosen[0];
    const alternate = retryVariant(miss, prior, reserve, {}, false);
    assert(alternate && !prior.ids.includes(alternate));
    let progress = checkTurn(prior, "A", false, true, undefined, 12, alternate);
    for (const q of chosen.slice(1)) progress = checkTurn(progress, q.kunci, true, true, undefined, 20);
    const saved = restoreDraft(reload(progress), pool);
    assert.deepEqual(saved.soal.map(q => q.id), prior.ids);
    const retry = draftQuestion(saved.draft, saved.soal, reserve);
    assert.equal(retry.id, alternate);
    assert.equal(retry.kata, miss.kata);
    assert.notEqual(retry.pola, "dengar");
    const another = retryVariant(retry, saved.draft, reserve, {}, false);
    assert(another && another !== alternate && !prior.ids.includes(another));
    const twice = checkTurn(saved.draft, "B", false, true, undefined, 25, another);
    const finished = checkTurn(twice, "C", true, true, undefined, 30);
    assert.equal(finished.finish.id, miss.id);
    assert.equal(draftQuestion(reload(finished), chosen, reserve).id, another);
    assert.equal(finished.first.length, SOAL_MANDARIN);
    assert.equal(finished.first.filter(a => !a.correct).length, 1);
    assert.deepEqual(finished.pending, []);
  }
  function testSentence(q, pool) {
    const d = { ...newDraft([q]), pick: [0, 2] };
    const saved = restoreDraft(reload(d), pool);
    assert.deepEqual(tileOrder(q,saved.draft.pick), d.pick);
    assert.deepEqual(tileOrder(q,[0,0]), [0]);
    assert.deepEqual(tileOrder(q,[0,999]), [0]);
    const mix = shuffleTiles(q.susunan.length,d.tileSeed);
    assert.deepEqual(shuffleTiles(q.susunan.length,saved.draft.tileSeed),mix);
    const order = q.susunan.map((_,n) => n);
    assert.notDeepEqual(mix,order.slice(1));
    assert.deepEqual([...mix].sort((a,b) => a-b),order.slice(1));
    const done = checkTurn(d,order,true,true,undefined,50);
    assert.deepEqual(tileOrder(q,reload(done).pick), order);
  }

  let total = 0, bonus = 0;
  const examples = new Map();
  for (const subject of ["mtk", "eng", "zh", "bio", "kim", "fis"]) {
    for (let grade=1; grade<=6; grade++) {
      const bank = await muatSoal(grade, subject);
      let extra = 0;
      for (const unit of susunJalur(grade,bank)) {
        for (const { soal } of unit.simpul.filter(step => step.jenis === "pelajaran")) {
          if (subject === "zh") testMandarinDraw(soal, semuaSoal(unit));
          for (const [i,q] of soal.entries()) {
            if (q.susunan) testSentence(q,soal);
            total++;
            for (const lang of ["id","en","zh"]) {
              const clue = coachTip(q,lang);
              const steps = coachSteps(q,lang);
              const sample = example(q,soal,lang);
              if (lang === "en") {
                if (!examples.has(subject)) examples.set(subject, new Set());
                examples.get(subject).add(sample);
                if (subject === "zh") {
                  if (q.pola && q.pola !== "dialog") assert.doesNotMatch(clue, /＿/);
                  if (q.susunan) {
                    assert(!clue.includes(q.teks.zh.pilihan[q.kunci]));
                    assert(!sample.includes(q.teks.zh.pilihan[q.kunci]));
                  }
                  const word = sample.split("\n")[1]?.split(" · ")[0];
                  assert(word && !soal.some(item => item.kata === word), `${q.id} · ${word}`);
                }
                if (i === 1 && ["zh","bio","kim","fis"].includes(subject)) {
                  const review = example(q,soal.slice(0,2),lang,[soal[0].id]);
                  // The full bank contains unseen drills for every word, so the earlier word must stay hidden.
                  if (subject === "zh") assert(!example(q,soal,lang,[soal[0].id]).includes(soal[0].teks.en.pembahasan[0]));
                  assert(review.includes(soal[0].teks.en.pembahasan[0]), `${q.id} · ${review}`);
                }
                if (q.topik.en === "Simple past: irregular verbs") assert.match(sample, /yesterday.*hid/i);
                if (q.topik.en === "Pronouns: my, your, his, her") assert.match(sample, /my raft.*\n.*your raft/);
              }
              const task = i > 0 && recall(q,soal.slice(0,i),lang);
              assert(steps.length >= 2, q.id);
              const parts = [clue, sample, ...steps];
              if (task) {
                if (subject === "zh") assert(task.prompt.includes(q.kata), q.id + " " + task.prompt);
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
