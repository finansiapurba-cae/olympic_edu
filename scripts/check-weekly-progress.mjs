import assert from "node:assert/strict";
import { createServer } from "vite";

const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] }, appType: "custom" });
try {
  const { copyCurrentWeek, recordMiss, recordTopic, recordWeeklyCorrection, resetWeek, weeklyReport, weekKey } =
    await vite.ssrLoadModule("/src/lib/weeklyReport.ts");
  const saved = new Map();
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    getItem: key => saved.get(key) ?? null,
    setItem: (key, value) => saved.set(key, value),
    removeItem: key => saved.delete(key),
  } });
  const topic = { id: "Pola", en: "Patterns", zh: "規律" };
  const texts = { id: "Angka berikutnya?", en: "Which number comes next?", zh: "下一個數字是什麼？" };
  const question = id => ({ id, kelas: 2, topik: topic,
    teks: Object.fromEntries(Object.entries(texts).map(([language, pertanyaan]) => [language, { pertanyaan }])) });
  const a = question("K2-001"), b = question("K2-002"), c = question("K2-003");
  const read = (learner, pending = [], language = "en", now) =>
    weeklyReport(learner, { salahIds: pending }, language, now);
  const counts = report => [report.practised, report.corrected, report.ids, report.hasActivity, report.partial];
  assert.deepEqual(counts(read("child")), [0, 0, [], false, false]);

  recordMiss("child", a, true);
  recordMiss("child", a, true);
  assert.deepEqual(counts(read("child")), [1, 0, [], true, false]);
  recordMiss("child", b, false);
  recordMiss("child", b, false);
  assert.deepEqual(counts(read("child", [b.id])), [2, 0, [b.id], true, false]);
  recordMiss("child", b, true);
  recordMiss("child", b, false);
  assert.deepEqual(counts(read("child", [b.id])), [2, 1, [b.id], true, false]);
  recordMiss("child", b, true);
  recordMiss("child", c, true, true); // A saved mistake from a previous week, corrected here.
  assert.deepEqual(counts(read("child")), [3, 2, [], true, false]);

  const labels = { en: ["Questions practised", "Questions answered correctly after a mistake"],
    id: ["Soal yang dikerjakan", "Soal yang dijawab benar setelah pernah salah"],
    zh: ["作答題數", "曾答錯、本週答對的題數"] };
  for (const [language, [attempts, corrections]] of Object.entries(labels)) {
    const text = read("child", [], language).summary;
    assert(text.split("\n").some(line => line.includes(attempts) && line.endsWith(" · 3")));
    assert(text.includes(corrections + " · 2"));
    assert(text.includes(topic[language]));
  }
  assert(read("child").summary.includes("Grade 2 · Patterns — 3 practised, 2 corrected"));
  for (const name of ["Plants", "Sounds", "Materials", "Habitats"]) {
    const item = { ...question("B2-" + name), topik: { id: name, en: name, zh: name } };
    recordMiss("several-skills", item, true, name === "Habitats");
  }
  const several = read("several-skills").summary;
  assert(several.indexOf("Grade 2 · Habitats") < several.indexOf("Grade 2 · Plants"));
  assert(several.includes("Plus 1 other skill"));
  assert.deepEqual(counts(read("sibling")), [0, 0, [], false, false]);
  const nextMonday = new Date();
  nextMonday.setDate(nextMonday.getDate() + (8 - (nextMonday.getDay() || 7)));
  assert.deepEqual(counts(read("child", [], "en", nextMonday)), [0, 0, [], false, false]);

  // Existing v1 data can prove earlier misses, but not every clean or corrected answer.
  const { monday } = JSON.parse(saved.get(weekKey("child")));
  saved.set(weekKey("old"), JSON.stringify({ monday, topics: {}, misses: { [a.id]: texts } }));
  assert.deepEqual(counts(read("old", [a.id])), [1, 0, [a.id], true, true]);
  recordMiss("old", a, true);
  assert.deepEqual(counts(read("old")), [1, 1, [], true, true]);
  assert(read("old").summary.includes("Some earlier answers this week"));
  saved.set(weekKey("old-empty"), JSON.stringify({ monday, topics: {}, misses: {} }));
  assert.deepEqual(counts(read("old-empty")), [0, 0, [], false, true]);
  recordMiss("lesson", b, false);
  recordWeeklyCorrection("lesson", b.id); // Remediation can use a variant; retain the original skill.
  recordWeeklyCorrection("lesson", b.id);
  assert.deepEqual(counts(read("lesson")), [1, 1, [], true, false]);
  assert(read("lesson").summary.includes("Grade 2 · Patterns — 1 practised, 1 corrected"));
  recordWeeklyCorrection("resumed-old-lesson", c.id, c);
  assert(read("resumed-old-lesson").summary.includes("Grade 2 · Patterns — 1 practised, 1 corrected"));

  // A trial with only correct answers transfers, overlapping IDs remain distinct.
  recordMiss("guest", a, true);
  copyCurrentWeek("guest", "account");
  assert.deepEqual(counts(read("account")), [1, 0, [], true, false]);
  recordTopic("guest", "topic-1", topic);
  copyCurrentWeek("old", "account");
  copyCurrentWeek("guest", "account");
  assert.deepEqual(counts(read("account")), [1, 1, [], true, true]);
  assert(read("account").summary.includes("Patterns"));
  resetWeek("account");
  assert.deepEqual(counts(read("account")), [0, 0, [], false, false]);
  assert.deepEqual(counts(read("guest")), [1, 0, [], true, false]);
  console.log("Weekly parent report checks passed.");
} finally {
  await vite.close();
}
