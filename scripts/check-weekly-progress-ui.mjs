// Run after npm run build, or set BASE_URL to the deployed site. Uses a fresh guest browser.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createServer, preview } from "vite";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || "playwright-core");
let loader, server, browser;
try {
  loader = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] }, appType: "custom" });
  const { muatSoal } = await loader.ssrLoadModule("/src/data/bank/index.ts");
  const bank = await muatSoal(2, "bio");
  if (!process.env.BASE_URL) {
    server = await preview({ configFile: false, preview: { host: "127.0.0.1", port: 0 }, build: { outDir: "dist" } });
  }
  const base = process.env.BASE_URL || "http://127.0.0.1:" + server.httpServer.address().port;
  const lessonUrl = new URL("/en/?start=trial&grade=2&subject=bio", base).href;
  browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" }),
    args: ["--mute-audio"] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const button = name => page.getByRole("button", { name, exact: true });
  const lesson = page.locator(".lesson");
  const report = page.getByRole("dialog", { name: "This week's report", exact: true });
  const openReport = async () => {
    await button("Statistics").click();
    await button("View this week's report").click();
    await report.waitFor();
  };
  const counts = async (practised, corrected, skill) => {
    const text = await report.innerText();
    const practiseLabel = "Questions practised (each counted once) · " + practised;
    const correctedLabel = "Questions answered correctly after a mistake · " + corrected;
    assert(text.split("\n").includes(practiseLabel), text);
    assert(text.split("\n").includes(correctedLabel), text);
    const link = await report.getByRole("link", { name: "Share via WhatsApp" }).getAttribute("href");
    const draft = new URL(link).searchParams.get("text");
    assert(draft?.includes(practiseLabel) && draft.includes(correctedLabel), "Share draft must match the displayed counts");
    if (skill) {
      const line = `Grade 2 · ${skill} — ${practised} practised, ${corrected} corrected`;
      assert(text.includes(line) && draft.includes(line), "Report and share draft must name the recorded skill: " + line);
    }
  };
  await page.goto(lessonUrl, { waitUntil: "domcontentloaded" });
  await lesson.getByRole("radio").first().waitFor();
  await openReport();
  await report.getByText(/No answers recorded on this device this week yet/).waitFor();
  await counts(0, 0);

  await page.goto(lessonUrl, { waitUntil: "domcontentloaded" });
  const id = (await lesson.locator(".select-all").innerText()).match(/\bB2-[\w-]+/)?.[0];
  const question = bank.find(q => q.id === id);
  assert(question, "The displayed Grade 2 biology question must exist in this release: " + id);
  const prompt = (await lesson.locator("h1").innerText()).replace(/\s+/g, " ").trim();
  const correct = "ABCD".indexOf(question.kunci);
  assert(correct >= 0);
  await lesson.getByRole("radio").nth((correct + 1) % 4).click();
  await button("CHECK").click();
  await lesson.getByText("Not quite", { exact: true }).waitFor();
  await openReport();
  await report.getByRole("button", { name: "Practise this question" }).waitFor();
  await report.getByText("Example question", { exact: true }).waitFor();
  assert((await report.innerText()).replace(/\s+/g, " ").includes(prompt), "The example must match the missed question");
  await counts(1, 0, question.topik.en);

  await report.getByRole("button", { name: "Practise this question" }).click();
  assert((await lesson.locator(".select-all").innerText()).includes(id), "Review must open the same missed question");
  await lesson.getByRole("radio").nth(correct).click();
  await button("CHECK").click();
  await button("CONTINUE").click();
  await button("Back to weekly report").click();
  await report.getByText("All caught up for this week.", { exact: true }).waitFor();
  await counts(1, 1, question.topik.en);
  await page.reload({ waitUntil: "domcontentloaded" });
  await openReport();
  await report.getByText("All caught up for this week.", { exact: true }).waitFor();
  await counts(1, 1, question.topik.en);
  assert.equal(await report.getByRole("button", { name: /^Practise / }).count(), 0);
  assert.deepEqual(errors, []);
  console.log("Weekly report passed for an empty guest, a missed question, a correction, the share draft and a reload.");
} finally {
  await browser?.close();
  if (server) await new Promise(resolve => server.httpServer.close(resolve));
  await loader?.close();
}
