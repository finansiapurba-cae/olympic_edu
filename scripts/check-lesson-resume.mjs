// Run after npm run build, or set BASE_URL to an existing development server.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createServer, preview } from "vite";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || "playwright-core");
const loader = await createServer({
  server: { middlewareMode: true, watch: null, hmr: false }, appType: "custom",
  optimizeDeps: { noDiscovery: true, include: [] },
});
const { muatSoal } = await loader.ssrLoadModule("/src/data/bank/index.ts");
const { susunJalur, bentukSoal, tebakanBibi, jawabanAngka, jalurBaru, semuaSoal, SOAL_MANDARIN } = await loader.ssrLoadModule("/src/lib/jalur.ts");
const { progresBaru, practiceDays, catatJawaban, simpanSesi } = await loader.ssrLoadModule("/src/lib/progres.ts");
const { jawabKebun } = await loader.ssrLoadModule("/src/lib/misi.ts");
const { checkTurn, newDraft } = await loader.ssrLoadModule("/src/lib/lessonDraft.ts");
const [unit] = susunJalur(1, await muatSoal(1));
const [mandarin] = susunJalur(1,await muatSoal(1, "zh"));
const [wordLesson, sentenceLesson] = mandarin.simpul;
const puzzle = sentenceLesson.soal.find(q => q.susunan && new Set(q.susunan).size === q.susunan.length);
assert(puzzle);
const earlier = sentenceLesson.soal.filter(q => !q.susunan && q.kata !== puzzle.kata).slice(0,SOAL_MANDARIN-1);
assert.equal(earlier.length + 1, SOAL_MANDARIN);
const lesson = unit.simpul[0];
const cards = lesson.soal;
await loader.close();

// Backfill existing records once, keep both days of the garden and never recount a completed session.
let sample = progresBaru();
sample.daily = { 1: { day: "2026-12-26", picks: ["A", "B"], ids: [], blooms: 0 } };
sample = jawabKebun(sample, 1, "2026-12-27", cards.slice(0, 6), 0, "A");
sample = catatJawaban(sample, cards[0], true, "ulang", "", "2026-12-28");
sample = simpanSesi(sample, { mode: "jalur", dijawab: 1, tanggal: "2026-12-29T12:00:00Z", durasiDetik: 10 });
assert.deepEqual(practiceDays(sample), { "2026-12-26": 2, "2026-12-27": 1, "2026-12-28": 1 });

async function run(browser, base, width) {
  const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: "reduce" });
  await context.addInitScript(() => localStorage.setItem("kms-coba", "1"));
  await context.route("**/*", route => new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
  const page = await context.newPage();
  page.setDefaultTimeout(22000);
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  const button = name => page.getByRole("button", {name, exact: true});
  const go = name => button(name).click();
  const resume = () => page.locator(".continue-lesson").click();
  const choice = i => page.locator(".lesson").getByRole("radio").nth(i).click();
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem("kms-progres-v1:coba")));
  const draft = async () => (await state()).lessonDrafts[lesson.id];
  const leave = async () => {
    await go("Leave lesson");
    await go("BACK TO PATH");
    await page.locator(".continue-lesson").waitFor();
  };
  const answer = async (i, correct = true) => {
    const q = cards[i % cards.length];
    const type = bentukSoal(q, i, cards.length);
    if (type === "ketik") await page.locator(".lesson input[inputmode=numeric]").fill(jawabanAngka(q, "en").angka);
    else if (type === "tebak") await choice((tebakanBibi(q) === q.kunci) === correct ? 0 : 1);
    else await choice(("ABCD".indexOf(q.kunci) + Number(!correct)) % 4);
    await go("CHECK");
    if (correct) await button("CONTINUE").waitFor();
  };
  try {
    await page.goto(new URL("/en/", base).href);
    await resume();
    const clue = "Touch each flower once. Have you checked the second row?";
    await page.locator(".lesson [data-question-visual]").first().waitFor();
    assert.equal(await page.locator(".lesson [data-question-visual]").count(), 1);
    assert.equal(await page.locator(".lesson .oe-object").count(), 8);
    await page.locator(".bibi-clue").getByText(clue).waitFor();
    const flower = page.locator(".lesson .oe-object").first();
    await flower.click();
    assert.equal(await flower.getAttribute("aria-pressed"),"true");
    assert.equal(await page.locator(".lesson .oe-object").count(),8);
    await go("Ask Bibi");
    await go("Give me a hint");
    await page.locator(".bee-chat").getByText(clue).waitFor();
    await go("Show an example");
    await page.locator(".bee-chat").getByText(/One dot rolls away/).waitFor();
    assert.doesNotMatch(await page.locator(".bee-chat").innerText(), /balloon|🎈/);
    await page.locator(".bibi-close").click();
    for (let i = 0; i < 4; i++) {
      await answer(i, i !== 0);
      if (i === 0) {
        const tutor = page.locator(".count-coach");
        await page.locator('[data-count-phase="hint"]').waitFor();
        assert.equal((await state()).totalDijawab, 1);
        assert.equal((await draft()).first[0].correct, false);
        assert.equal((await state()).jalur?.hati ?? 5, 5);
        assert.equal(await page.locator(".lesson-reading,.bibi-bonus,.bee-chat,.lesson [data-question-visual]").count(), 0);
        await tutor.getByRole("button",{name:"Object 1",exact:true}).click();
        await tutor.getByRole("button",{name:"Object 1",exact:true}).click();
        assert.deepEqual((await draft()).countCoach.marks,[0]);
        await page.reload(); await resume();
        assert.equal(await tutor.getByRole("button",{name:"Object 1",exact:true}).getAttribute("aria-pressed"), "true");
        if (width < 640) {
          await go("Show me how");
          assert.equal(await tutor.locator(".count-object b").count(), 8);
          await go("Try a new picture");
        } else await tutor.getByRole("button", {name:"8",exact:true}).click();
        await page.locator('[data-count-phase="fresh"]').waitFor();
        const n=await tutor.locator(".count-object").count();
        assert.notEqual(n,8);
        assert.equal(await tutor.locator(".count-object b").count(),0);
        const other=tutor.locator(".count-options button").filter({hasNotText:new RegExp("^"+n+"$")}).first();
        await other.click();
        assert.equal((await draft()).countCoach.phase,"fresh");
        await tutor.getByRole("button",{name:String(n), exact:true}).click();
        await page.reload(); await resume();
        await page.locator('[data-count-phase="solved"]').waitFor();
        assert.equal((await state()).totalDijawab,1);
        assert.equal((await state()).totalBenar,0);
      }
      if (i === 2) {
        const bonus = page.locator(".bibi-bonus");
        await bonus.locator(".bibi-pick").first().click();
        await bonus.getByRole("status").waitFor();
        assert.equal((await state()).totalDijawab, 3);
      }
      if (i !== 3) await go("CONTINUE");
    }
    // Leave directly from the fourth answer's feedback, without advancing.
    if (width < 640) await leave();
    await go("Statistics");
    await page.getByText("Questions answered today · 4").waitFor();
    await page.getByRole("button", {name: /For parents and teachers/}).click();
    for (const [label, expected] of [["Questions answered", 4], ["Lessons completed", 0], ["Lessons in progress", 1]]) {
      assert.equal(await page.getByText(label, {exact: true}).locator("..").locator("p").nth(1).textContent(), String(expected));
    }
    await page.getByText("Finished sessions only").waitFor();
    assert.equal((await state()).totalBenar, 3);
    const firstFour = await draft();
    assert.deepEqual(firstFour.pending, cards.slice(4).map(q => q.id));
    await go("Learn");
    await page.locator(".continue-lesson").filter({ hasText: "Question 5" }).waitFor();
    await resume();
    await page.locator(".lesson").getByText(`5/${cards.length}`, {exact: true}).waitFor();
    const question = await page.locator(".lesson h1").innerText();
    const warmup = page.locator(".number-bridge");
    const tapStep = name => warmup.getByRole("button", {name, exact:true}).click();
    await tapStep("3");
    await warmup.getByText("Go one place right from 4.").waitFor();
    await tapStep("5");
    await warmup.locator(".bibi-next").click();
    await page.reload();
    await resume();
    await warmup.getByText("Which number comes just before 11?").waitFor();
    if (width < 640) await tapStep("Jump ahead");
    else for (const answer of ["10","18"]) {
      await tapStep(answer);
      await warmup.locator(".bibi-next").click();
    }
    await warmup.waitFor({state:"hidden"});
    assert.equal((await state()).totalDijawab, 4);
    assert.deepEqual((await draft()).pending, firstFour.pending);
    const field = page.locator(".lesson input[inputmode=numeric]");
    if (await field.count()) await field.fill("17");
    else await choice(0);
    await page.reload();
    await resume();
    assert.equal(await page.locator(".lesson h1").innerText(), question);
    assert.equal(await warmup.count(), 0);
    if (await field.count()) assert.equal(await field.inputValue(), "17");
    else assert.equal(await page.locator(".lesson [aria-checked=true]").count(), 1);
    assert.deepEqual((await draft()).first, firstFour.first);
    await leave();
    await page.locator(".map-toolbar select").selectOption("2");
    await page.locator(".map-toolbar").getByRole("button", {name: "English"}).click();
    await resume();
    await choice(0);
    await go("CHECK");
    await leave();
    await page.reload();
    await page.locator(".continue-lesson").filter({hasText: "Question 2"}).waitFor();
    await page.locator(".map-toolbar select").selectOption("1");
    await page.locator(".map-toolbar").getByRole("button", {name:"Math"}).click();
    await page.locator(".continue-lesson").filter({ hasText: "Question 5" }).waitFor();
    await resume();
    assert.equal(await page.locator(".lesson h1").innerText(), question);
    for (let i = 4; i < cards.length; i++) {
      await answer(i);
      if (i !== cards.length - 1) await go("CONTINUE");
    }
    await page.reload();
    await resume();
    await go("CONTINUE");
    await page.locator(".lesson-result").waitFor();
    const done = await state();
    assert.equal(done.totalDijawab, cards.length + 1);
    assert.equal(done.riwayat.length, 1);
    assert.equal(done.riwayat[0].dijawab, cards.length);
    assert.equal(done.riwayat[0].salah, 1);
    assert.equal(done.diperbaiki, 1);
    assert.equal(done.jalur.selesai[lesson.id], 1);
    assert.equal(done.jalur.madu, 10);
    assert.equal(done.lessonDrafts[lesson.id], undefined);
    assert.equal(Object.keys(done.lessonDrafts).length, 1, "Retain the unfinished English lesson");
    assert.equal(Object.values(done.practiceDays).reduce((sum, n) => sum + n), done.totalDijawab);
    // A topic test has a random set of eight questions. Reloading must retain the exact draw.
    const trial = { ...progresBaru(), gradeOneMathOrder: "foundations", jalur: jalurBaru() };
    for (const step of unit.simpul.slice(0,-1)) trial.jalur.selesai[step.id] = 1;
    await page.evaluate(p => localStorage.setItem("kms-progres-v1:coba", JSON.stringify(p)), trial);
    await page.reload();
    await resume();
    await choice(1);
    await go("CHECK");
    await go("CONTINUE");
    const prompt = await page.locator(".lesson h1").innerText();
    const original = (await state()).lessonDrafts[unit.simpul.at(-1).id];
    await page.reload();
    await resume();
    assert.equal(await page.locator(".lesson h1").innerText(), prompt);
    assert.deepEqual((await state()).lessonDrafts[unit.simpul.at(-1).id], original);
    // Enter the last turn of a Mandarin lesson. The other tasks have already been answered.
    let chinese = { ...progresBaru(), jalur: { ...jalurBaru(), kelas: 1, mapel: "zh", selesai: { [wordLesson.id]: 1 } } };
    let sentences = newDraft([...earlier,puzzle]);
    for (const q of earlier) {
      sentences = checkTurn(sentences, q.kunci, true, true, undefined, 0);
      chinese = catatJawaban(chinese, q, true, "ulang", "");
    }
    chinese.lessonDrafts = { [sentenceLesson.id]: sentences };
    await page.evaluate(p => localStorage.setItem("kms-progres-v1:coba", JSON.stringify(p)), chinese);
    await page.reload();
    await resume();
    const free = page.locator('[data-tile="free"]:enabled');
    const placed = page.locator('[data-tile="placed"]');
    await free.first().click();
    const order = await free.allTextContents();
    const tile = await placed.first().textContent();
    const puzzleDraft = async () => (await state()).lessonDrafts[sentenceLesson.id];
    const placedDraft = await puzzleDraft();
    assert.equal(placedDraft.pick.length, 2);
    await page.reload();
    await resume();
    assert.equal(await placed.first().textContent(),tile);
    assert.deepEqual(await free.allTextContents(), order);
    assert.deepEqual((await puzzleDraft()).pick, placedDraft.pick);
    // Selecting the remaining tiles in their displayed order guarantees a miss (shuffle is never sorted).
    for (let i=2; i<puzzle.susunan.length; i++) await free.first().click();
    await go("CHECK");
    await button("CONTINUE").waitFor();
    const missed = await puzzleDraft();
    const replacement = semuaSoal(mandarin).find(q => q.id === missed.alternates[puzzle.id][0]);
    assert.equal(replacement.kata, puzzle.kata);
    assert(!replacement.susunan);
    assert.equal((await state()).totalDijawab, SOAL_MANDARIN);
    await page.reload();
    await resume();
    await page.locator(".lesson").getByText(/TRY AGAIN/).waitFor();
    await page.locator(".lesson").getByText(new RegExp(replacement.id)).first().waitFor();
    await choice("ABCD".indexOf(replacement.kunci));
    await go("CHECK");
    await button("CONTINUE").waitFor();
    await page.reload();
    await resume();
    await page.locator(".lesson").getByText(new RegExp(replacement.id)).first().waitFor();
    await go("CONTINUE");
    await page.locator(".lesson-result").waitFor();
    const mandarinDone = await state();
    assert.equal(mandarinDone.totalDijawab, SOAL_MANDARIN);
    assert.equal(mandarinDone.diperbaiki, 1);
    assert.equal(mandarinDone.riwayat[0].salah, 1);
    assert.equal(mandarinDone.lessonDrafts[sentenceLesson.id], undefined);
    const correctedWeek = await page.evaluate(() => JSON.parse(localStorage.getItem("oe-local-week-v1:coba")));
    assert.equal(correctedWeek.answers[puzzle.id], true);
    assert.equal(correctedWeek.answers[replacement.id], undefined);

    // If the remaining turn is a coached count, completing the fresh picture must finish the lesson once.
    const short = { ...progresBaru(), gradeOneMathOrder:"foundations", jalur:jalurBaru(),
      lessonDrafts:{[lesson.id]:newDraft([cards[0]])} };
    await page.evaluate(p => localStorage.setItem("kms-progres-v1:coba",JSON.stringify(p)),short);
    await page.reload(); await resume();
    await choice(("ABCD".indexOf(cards[0].kunci) + 1) % 4); await go("CHECK");
    await go("Show me how"); await go("Try a new picture");
    const coach = page.locator(".count-coach");
    const fresh = await coach.locator(".count-object").count();
    await coach.getByRole("button",{name:String(fresh),exact:true}).click();
    await go("CONTINUE");
    await page.locator(".lesson-result").waitFor();
    const last = await state();
    assert.equal(last.riwayat.length,1);
    assert.equal(last.riwayat[0].dijawab,1);
    assert.equal(last.riwayat[0].salah,1);
    assert.equal(last.jalur.madu,10);
    assert.equal(last.jalur.hati,5);
    assert.equal(last.diperbaiki,1);
    assert.equal(last.lessonDrafts[lesson.id],undefined);
    assert.deepEqual(errors, []);
  } catch (err) {
    console.error(width, await page.locator("body").innerText().then(s => s.slice(0, 900)), errors);
    throw err;
  } finally { await context.close(); }
}

let server, browser;
try {
  if (!process.env.BASE_URL) server = await preview({configFile:false, preview:{host:"127.0.0.1",port:0}, build:{outDir:process.env.BUILD_DIR || "dist"}});
  const base = new URL(process.env.BASE_URL || "http://127.0.0.1:" + server.httpServer.address().port);
  browser = await chromium.launch({ ...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:"chrome"}), args:["--mute-audio"] });
  for (const width of [1280, 390]) {
    await run(browser, base, width);
    console.log("Lesson, retry, final feedback, cross-grade drafts, statistics, test order and Mandarin sentence retries passed at", width);
  }
} finally {
  await browser?.close();
  if (server) await new Promise(resolve => server.httpServer.close(resolve));
}
