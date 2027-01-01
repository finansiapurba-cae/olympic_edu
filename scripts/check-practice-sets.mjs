// Use a fresh guest for each language. Run after building, or set BASE_URL to a deployed release.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { preview } from "vite";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || "playwright-core");
const packs = {
  indonesia: { "osd-2025-1": "23", "osd-2025-2": "12", "osn-latihan-1": "★", "osn-latihan-2": "23" },
  internasional: { "intl-latihan-1": "4", "intl-latihan-2": "12" },
  standar: { "standar-1": "6", "standar-2": "5" },
};
const routes = [
  ["/", 360, "Keluar dari pelajaran", "KEMBALI KE JALUR", "Paket soal", "Buka semua topik"],
  ["/en/", 1280, "Leave lesson", "BACK TO PATH", "Question sets", "Unlock every topic"],
  ["/zh-hant/", 390, "離開課程", "回到學習路徑", "題組", "解鎖所有主題"],
];

let server, browser;
try {
  if (!process.env.BASE_URL) {
    server = await preview({ configFile: false, preview: { host: "127.0.0.1", port: 0 }, build: { outDir: "dist" } });
  }
  const base = process.env.BASE_URL || "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" }),
    args: ["--mute-audio"] });

  for (const [route, width, leave, back, tab, subscribe] of routes) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: "reduce", hasTouch: width < 600 });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const button = name => page.getByRole("button", { name, exact: true });
    const fits = async label => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      route + " horizontal overflow at " + label);
    const checkLock = async action => {
      await action.click();
      const locked = page.getByRole("dialog", { name: subscribe, exact: true });
      await locked.waitFor();
      await page.keyboard.press("Escape");
      await locked.waitFor({ state: "hidden" });
    };
    await page.goto(new URL(route + "?start=trial&grade=1&subject=mtk", base).href, { waitUntil: "domcontentloaded" });
    await button(leave).click();
    await button(back).click();
    await page.locator(".math-tabs").getByRole("button", { name: tab, exact: true }).click();
    const sets = page.locator("#paket-olimpiade");
    for (const [category, group] of Object.entries(packs)) {
      const option = sets.locator(`.ps-categories [data-category="${category}"]`);
      await option.click();
      assert.equal(await option.getAttribute("aria-pressed"), "true");
      assert.deepEqual(await sets.locator("[data-pack]").evaluateAll(list => list.map(el => el.dataset.pack).sort()),
        Object.keys(group).sort());
      for (const [id, answer] of Object.entries(group)) {
        const card = sets.locator(`[data-pack="${id}"]`);
        await card.locator(".ps-pick").click();
        const warm = card.locator(".set-warmup");
        await warm.waitFor();
        const strip = warm.locator(".set-warmup-strip");
        const initial = await strip.innerText();
        const choices = warm.locator(".set-warmup-choices button");
        const values = await choices.allTextContents();
        assert.equal(new Set(values).size, 3);
        assert(values.includes(answer), id);
        await choices.nth(values.findIndex(value => value !== answer)).click();
        assert((await warm.getByRole("status").innerText()).length > 5, id + " needs a hint");
        const replay = warm.locator(".set-warmup-next");
        assert.equal(await replay.isVisible(), false);
        await choices.nth(values.indexOf(answer)).click();
        await replay.waitFor();
        assert.equal(await warm.locator(".set-warmup-choices button:disabled").count(), 3);
        await replay.click();
        assert.notEqual(await strip.innerText(), initial);
        assert.equal(await warm.getByRole("status").textContent(), "");
        assert.match(await card.locator(".ps-meter").innerText(), /^0\//, "Warm-ups must not earn question credit");
        await fits(id);
      }
    }
    await checkLock(sets.locator(".ps-quick"));

    const explore = page.locator(".ps-explorer:visible");
    const topics = explore.locator(".ps-topics button");
    const grades = explore.locator(".ps-grades button");
    const levels = explore.locator(".ps-level button");
    const count = async locator => Number((await locator.innerText()).split("·").at(-1).trim());
    const checkTopic = async () => {
      const item = topics.nth(1);
      await item.click();
      assert.equal(await item.getAttribute("aria-pressed"), "true");
      const n = await count(item);
      assert(n > 0 && n < await count(topics.first()));
      assert.equal(Number((await explore.locator(".ps-all").innerText()).match(/\d+/)?.[0]), n);
      assert((await explore.locator(".ps-count strong").innerText()).includes((await item.innerText()).split("·")[0].trim()));
      await fits("topic");
    };
    await explore.locator('[data-path="osn"]').click();
    await checkTopic();
    await checkLock(explore.locator(".ps-all"));
    await explore.locator('[data-path="bank"]').click();
    await grades.nth(4).click();
    await topics.first().waitFor();
    assert.equal(await grades.nth(4).getAttribute("aria-pressed"), "true");
    assert.equal(await count(topics.first()), Number(await grades.nth(4).locator("small").innerText()));
    await levels.nth(2).click();
    assert.equal(await levels.nth(2).getAttribute("aria-pressed"), "true");
    assert.equal(await count(topics.first()), await count(levels.nth(2)));
    await checkTopic();
    await explore.locator("summary").click();
    await explore.locator("details p").waitFor();
    await checkLock(explore.locator(".ps-all"));
    assert.deepEqual(errors, []);
    console.log("PASS", route, width, "8 warm-ups, replay, topic counts, grade, difficulty, sources and subscription prompts");
    const direct = new URL(route + "?start=trial&section=sets",base);
    await page.goto(direct.href,{waitUntil:"domcontentloaded"});
    await sets.locator(".set-warmup").waitFor();
    await page.close();
  }
} finally {
  await browser?.close();
  if (server) await new Promise(resolve => server.httpServer.close(resolve));
}
