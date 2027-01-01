// Run after building, or point BASE_URL at a deployed release. Each viewport uses a new guest.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createServer, preview } from "vite";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || "playwright-core");
const timo = JSON.parse(readFileSync(new URL("../src/data/bank/timo.json", import.meta.url), "utf8"));
const packs = [
  ...JSON.parse(readFileSync(new URL("../src/data/bank/paket.json", import.meta.url), "utf8")),
  ...Object.entries(timo).map(([id,soal])=>({id,soal,kategori:"internasional"})),
];
const grades = [1, 2, 3, 4, 5, 6];
const categories = ["indonesia", "internasional", "standar"];
const answers = {
  "timo-2018-p1": { 1: "8" },
  "timo-final-2020-21-p1": { 1: "4" },
  "timo-heat-2021-22-g2": { 2: "12" },
  "osn-latihan-1": { 1: "★", 2: "17", 3: "16" },
  "intl-latihan-1": { 1: "4", 2: "10", 3: "2" },
  "standar-1": { 1: "6", 2: "7", 3: "20" },
  "osd-2025-1": { 4: "9", 5: "23", 6: "13" },
  "osd-2025-2": { 5: "12" },
  "osn-latihan-2": { 4: "23", 5: "30", 6: "12" },
  "intl-latihan-2": { 4: "7", 5: "12", 6: "1" },
  "standar-2": { 4: "8", 5: "5", 6: "9" },
};
const routes = [
  ["/", "Keluar dari pelajaran", "KEMBALI KE JALUR", "Paket soal", "Buka semua topik", g => "Kelas " + g + " SD", "soal"],
  ["/en/", "Leave lesson", "BACK TO PATH", "Question sets", "Unlock every topic", g => "Grade " + g, "questions"],
  ["/zh-hant/", "離開課程", "回到學習路徑", "題組", "解鎖所有主題", g => g + " 年級", "題"],
];

// Check the displayed totals against the questions themselves, including dynamically generated practice.
const groups = grades.map(grade => packs.map(p => ({
  id: p.id, category: p.kategori, total: p.soal.filter(q => q.kelas === grade).length,
})).filter(p => p.total));
const total = groups.flat().reduce((n, p) => n + p.total, 0);
assert.equal(total, packs.reduce((n, p) => n + p.soal.length, 0));
const banks = { osn: [], bank: [] };
const source = await createServer({ configFile: false, appType: "custom", server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] } });
try {
  const { muatSoal, KATEGORI_OSN } = await source.ssrLoadModule("/src/data/bank/index.ts");
  for (const grade of grades) {
    const bank = await muatSoal(grade);
    banks.bank.push(bank);
    banks.osn.push(bank.filter(q => q.kategori === KATEGORI_OSN));
  }
} finally {
  await source.close();
}

async function checkWarmup(card, grade, { id, total }) {
  const answer = answers[id]?.[grade];
  const label = id + ", grade " + grade;
  assert(answer, "Missing warm-up answer for " + label);
  await card.locator(".ps-pick").click();
  const warm = card.locator(".set-warmup");
  await warm.waitFor();
  const strip = warm.locator(".set-warmup-strip");
  const initial = await strip.innerText();
  const choices = warm.locator(".set-warmup-choices button");
  const values = await choices.allTextContents();
  assert.equal(new Set(values).size, 3, label);
  assert(values.includes(answer), label + " expected " + answer + " among " + values);
  await choices.nth(values.findIndex(value => value !== answer)).click();
  assert((await warm.getByRole("status").innerText()).length > 5, label + " needs a hint");
  const replay = warm.locator(".set-warmup-next");
  assert.equal(await replay.isVisible(), false, label);
  await choices.nth(values.indexOf(answer)).click();
  await replay.waitFor();
  assert.equal(await warm.locator(".set-warmup-choices button:disabled").count(), 3);
  await replay.click();
  assert.notEqual(await strip.innerText(), initial, label);
  assert.equal(await warm.getByRole("status").textContent(), "");
  assert.equal(await card.locator(".ps-meter").innerText(), "0/" + total, "Warm-ups must not earn question credit");
}

async function checkPage(browser, base, [route, leave, back, tab, subscribe, gradeName, unit], width) {
  const page = await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: "reduce", hasTouch: width < 600 });
  const errors = [];
  const label = route + " " + width + "px";
  page.on("pageerror", error => errors.push(error.message));
  const button = name => page.getByRole("button", { name, exact: true });
  const goto = query => page.goto(new URL(route + "?start=trial&" + query, base).href, { waitUntil: "domcontentloaded" });
  const fits = async stage => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
    label + " horizontal overflow at " + stage);
  const checkLock = async action => {
    await action.click();
    const locked = page.getByRole("dialog", { name: subscribe, exact: true });
    await locked.waitFor();
    await page.keyboard.press("Escape");
    await locked.waitFor({ state: "hidden" });
  };
  const sets = page.locator("#paket-olimpiade");
  const select = page.locator(".map-toolbar select");
  const checkCards = async (grade, category) => {
    const context = label + " " + gradeName(grade) + " " + category;
    assert.equal(await select.inputValue(), String(grade), context);
    const heading = await sets.locator("header h2").innerText();
    assert(heading.includes(tab) && heading.includes(gradeName(grade)), context + " heading: " + heading);
    const all = groups[grade - 1];
    const hero = await page.locator(".ps-total").innerText();
    assert(new RegExp("(?:^|\\D)" + all.reduce((n, p) => n + p.total, 0) + "\\s+" + unit).test(hero), context + " hero: " + hero);
    const expected = all.filter(p => p.category === category);
    assert.equal(await sets.locator('.ps-categories [aria-pressed="true"]').getAttribute("data-category"), category, context);
    assert.deepEqual(await sets.locator("[data-pack]").evaluateAll(list => list.map(el => el.dataset.pack).sort()),
      expected.map(p => p.id).sort(), context);
    assert.equal(await sets.locator(".ps-pick[aria-pressed=true]").count(), 1, context);
    for (const { id, total } of expected) {
      const card = sets.locator('[data-pack="' + id + '"]');
      assert.equal(await card.locator(".ps-meter").innerText(), "0/" + total, context + " " + id);
    }
    return expected;
  };

  try {
    await goto("grade=1&subject=mtk");
    await button(leave).click();
    await button(back).click();
    await page.locator(".math-tabs").getByRole("button", { name: tab, exact: true }).click();

    for (const category of categories) {
      await sets.locator('.ps-categories [data-category="' + category + '"]').click();
      for (const grade of grades) {
        // Select the category just once. Changing the grade must keep it selected.
        await select.selectOption(String(grade));
        for (const pack of await checkCards(grade, category)) {
          const card = sets.locator('[data-pack="' + pack.id + '"]');
          await checkWarmup(card, grade, pack);
          assert.equal(Number((await card.locator(".ps-all").innerText()).match(/\d+/)?.[0]), pack.total);
          assert.equal(await card.locator(".ps-quick").isVisible(), pack.total > 5);
          if (pack.id === "osd-2025-1" && grade === 4) await checkLock(card.locator(".ps-quick"));
          if (pack.id === "osn-latihan-1" && grade === 1) await checkLock(card.locator(".ps-all"));
          await fits(pack.id + " grade " + grade);
        }
      }
    }

    const explore = page.locator(".ps-explorer:visible");
    const topics = explore.locator(".ps-topics button");
    const gradeButtons = explore.locator(".ps-grades button");
    const levels = explore.locator(".ps-level button");
    const count = text => Number(text.split("·").at(-1).trim());
    for (const path of ["osn", "bank"]) {
      await explore.locator('[data-path="' + path + '"]').click();
      assert.deepEqual((await gradeButtons.locator("small").allTextContents()).map(Number), banks[path].map(q => q.length));
      for (const grade of grades) {
        const gradeButton = gradeButtons.nth(grade - 1);
        await gradeButton.click();
        await topics.first().waitFor();
        assert.equal(await gradeButton.getAttribute("aria-pressed"), "true");
        await checkCards(grade, "standar");
        const questions = banks[path][grade - 1];
        assert.equal(count(await topics.first().innerText()), questions.length);
        if (path === "bank") {
          assert.deepEqual((await levels.allTextContents()).map(count),
            [questions.length, ...["mudah", "sedang", "sulit"].map(l => questions.filter(q => q.tingkat === l).length)]);
          await levels.nth(2).click();
          assert.equal(await levels.nth(2).getAttribute("aria-pressed"), "true");
          assert.equal(count(await topics.first().innerText()), count(await levels.nth(2).innerText()));
        }
        const totals = (await topics.allTextContents()).map(count);
        assert.equal(totals.slice(1).reduce((sum, n) => sum + n, 0), totals[0]);
        const item = topics.nth(1);
        await item.click();
        assert.equal(await item.getAttribute("aria-pressed"), "true");
        assert(totals[1] > 0 && totals[1] < totals[0]);
        assert.equal(Number((await explore.locator(".ps-all").innerText()).match(/\d+/)?.[0]), totals[1]);
        assert((await explore.locator(".ps-count strong").innerText()).includes((await item.innerText()).split("·")[0].trim()));
        await fits(path + " topic grade " + grade);
      }
      if (path === "bank") {
        await explore.locator("summary").click();
        await explore.locator("details p").waitFor();
      }
      await checkLock(explore.locator(".ps-all"));
    }

    await goto("section=sets");
    await sets.locator(".set-warmup").waitFor();
    // Explicit grade must override the guest's last grade, even without a subject parameter.
    await goto("section=sets&grade=5");
    await sets.locator(".set-warmup").waitFor();
    await checkCards(5, "indonesia");
    for (const [pack, items] of Object.entries(timo)) {
      const grade = items[0].kelas;
      await goto("section=sets&grade="+grade+"&pack="+pack);
      const warm = sets.locator(".ps-active .set-warmup");
      await warm.waitFor();
      await checkCards(grade, "internasional");
      assert.equal(await warm.locator("cite + p").count(),1);
      assert.equal(await warm.locator("cite").getAttribute("data-source"),pack);
      assert.match(await warm.locator("cite").innerText(),/TIMO/);
      await fits(pack+" direct link");
    }
    assert.deepEqual(errors, []);
    console.log("PASS", label, groups.flat().length, "grade-specific warm-ups,", total,
      "set questions, six grades, OSN and bank totals, topics, locks, sources and TIMO links with citations");
  } finally {
    await page.close();
  }
}

let server, browser;
try {
  if (!process.env.BASE_URL) {
    server = await preview({ configFile: false, preview: { host: "127.0.0.1", port: 0 }, build: { outDir: "dist" } });
  }
  const base = process.env.BASE_URL || "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" }),
    args: ["--mute-audio"] });
  for (const route of routes) {
    await Promise.all([route[0] === "/zh-hant/" ? 390 : 360, 1280].map(width => checkPage(browser, base, route, width)));
  }
} finally {
  await browser?.close();
  if (server) await new Promise(resolve => server.httpServer.close(resolve));
}
