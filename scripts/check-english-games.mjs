// Run after npm run build. Set BASE_URL for an existing preview, PLAYWRIGHT_PATH for
// a separate playwright-core install, or CHROME_PATH to choose a Chromium executable.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { checkMandarinGames, firstMandarinGames } from "./check-mandarin-games.mjs";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || "playwright-core");
const firstGames = [101, 102, 103, 106, 124, 123];
const counts = [5, 5, 5, 4, 4, 4];
const tabs = {
  en: ["Map", "Stories", "Games"],
  id: ["Peta", "Cerita", "Permainan"],
  "zh-Hant": ["地圖", "故事", "遊戲"],
};
const button = (within, name) => within.getByRole("button", { name, exact: true });

async function runViewport(browser, base, width, account) {
  const mobile = width === 390;
  const context = await browser.newContext({
    viewport: { width, height: mobile ? 844 : 900 }, isMobile: mobile, hasTouch: mobile,
    reducedMotion: "reduce", serviceWorkers: "block", locale: "en-US",
  });
  const key = "kms-progres-v1:" + (account ? "fixture-account" : "coba");
  const errors = [];
  const routes = new Set();
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  page.on("pageerror", error => errors.push(error.message));
  const activate = element => mobile ? element.tap() : element.click();
  const tap = selector => activate(page.locator(selector));
  const choose = (group, name) => activate(button(page.locator(group), name));
  const locale = lang => tap('.language-picker:visible button[lang="' + lang + '"]');
  const visible = locator => locator.waitFor({ state: "visible" });
  const textIs = (selector, text) => visible(page.locator(selector).getByText(text, { exact: true }));
  const game = id => page.locator("#english-game-" + id);
  const english = () => choose(".map-toolbar", "English");
  const games = async () => {
    await choose(".english-tabs", "Games");
    await visible(page.getByRole("heading", { name: "English games", exact: true }));
  };
  const grade = value => page.locator(".map-toolbar select").selectOption(String(value));
  const mandarin = () => checkMandarinGames({ page, account, width, grade, activate, tap, choose, locale, visible, textIs, validateLayout });
  async function validateLayout() {
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "Page overflows at " + width);
    await visible(page.locator(".language-picker:visible"));
  }
  // Synthetic devices and account requests stay in this isolated browser context.
  await context.addInitScript(({ key, account }) => {
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify({
        versi: 1, skor: 13, englishMedia: { video101: 1, stories0: 1 }, mandarin: { video0: 1 },
      }));
      if (account) localStorage.setItem("kms-sesi", JSON.stringify({
        id: "fixture-account", username: "fixture", nama: "Fixture", kelas: 1,
        token: "fixture-only", refresh: "fixture-only", kedaluwarsa: Date.now() + 3600000,
      }));
    }
  }, { key, account });
  await context.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (/^\/(?:auth|rest)\/v1\//.test(url.pathname)) {
      routes.add(url.pathname);
      const headers = { "Access-Control-Allow-Origin": base.origin, "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": route.request().headers()["access-control-request-headers"] || "*" };
      if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers });
      if (url.pathname === "/rest/v1/rpc/is_guru") return route.fulfill({ json: false, headers });
      if (url.pathname === "/rest/v1/progres") return route.fulfill({ json: [], headers });
      throw new Error("Unexpected account request: " + url.pathname);
    }
    if (url.origin === base.origin) return route.continue();
    return route.abort();
  });

  async function solve(grade, round) {
    if (grade === 1) {
      await choose(".ej-finds", ["Red", "Yellow", "Blue"][round]);
      await tap(".ej-basket");
    } else if (grade === 2) {
      await choose(".ej-racers", ["Fox", "Rabbit", "Penguin"][round]);
      if (round === 0) {
        await tap(".ej-podium .step-2");
        await visible(page.getByText("Look for podium number 1.", { exact: true }));
        assert.equal(await page.locator(".ej-next").count(), 0);
      }
      await tap(".ej-podium .step-" + round);
    } else if (grade === 3) {
      const route = [["Up", "Around"], ["Down", "Up", "Around"], ["Around", "Down", "Up"]][round];
      for (const word of route) await choose(".ej-words", word);
      await tap(".ej-run");
    } else if (grade === 4) {
      const tiles = [["The moon", "is", "shining", "above us."], ["We", "can", "see", "a bright planet."],
        ["The comet", "has", "an", "icy centre."]][round];
      for (const tile of tiles) await choose(".senior-tiles", tile);
      await tap(".senior-actions .senior-primary");
    } else if (grade === 5) {
      const [word, correction] = [["write", "writes"], ["stick", "stuck"], ["tall", "taller"]][round];
      await choose(".senior-draft", word);
      await choose(".senior-tiles", correction);
    } else {
      const [first, second, conclusion] = [
        ["The cave is on Gull Island.", "Only the green map shows Gull Island.", "Take the green map."],
        ["The chest opens with a key that has three teeth.", "Only the brass key has three teeth.", "Use the brass key."],
        ["Bibi put the coin in a striped pouch.", "The captain put the striped pouch in her cabin.", "The coin is in the cabin."],
      ][round];
      await choose(".senior-notes", first);
      await choose(".senior-notes", second);
      await tap(".senior-actions .senior-primary");
      await choose(".senior-conclusions", conclusion);
    }
    await tap(grade <= 3 ? ".ej-next" : ".senior-success button");
  }

  try {
    await page.goto(new URL("en/", base).href);
    if (!account) {
      await page.locator(".parent-grade select").selectOption("1");
      await tap(".parent-actions .trial");
    }
    await english();
    await games();
    await validateLayout();
    await textIs("#english-game-101", "Watched before");
    assert.match(await page.locator(".eg-count").innerText(), /^0\/5 /);
    if (account) {
      assert.equal(await page.locator(".eg-locked").count(), 0);
      for (const [index, firstId] of firstGames.entries()) {
        await grade(index + 1);
        await visible(game(firstId));
        const cards = await page.locator(".eg-card").evaluateAll(buttons => buttons.map(b => b.id));
        assert.equal(cards.length, counts[index]);
        assert.equal(await page.locator(".eg-locked").count(), 0);
        for (const card of cards) {
          await tap("#" + card);
          await visible(page.locator(index < 3 ? ".english-junior" : ".senior-game"));
          await validateLayout();
          await tap(".eg-back");
        }
      }
      assert.ok(routes.has("/rest/v1/progres"), "Signed-in session did not load account progress");
      await mandarin();
      return;
    }
    for (const lang of ["id", "zh-Hant", "en"]) {
      await locale(lang);
      assert.deepEqual(await page.locator(".english-tabs button").allTextContents(), tabs[lang]);
    }
    for (const [index, id] of firstGames.entries()) {
      const n = index + 1;
      await grade(n);
      await visible(game(id));
      assert.equal(await page.locator(".eg-card").count(), counts[index]);
      assert.equal(await page.locator(".eg-locked").count(), counts[index] - 1);
      await activate(page.locator(".eg-card").nth(1));
      await visible(page.getByRole("dialog").getByRole("heading", { name: "Packages and prices · Grade " + n }));
      await page.keyboard.press("Escape");
      await activate(game(id));
      await validateLayout();
      for (let round = 0; round < 3; round++) {
        if (n === 2 && round === 1) {
          await locale("zh-Hant");
          await textIs(".ej-countline", "回合 2 / 3");
          await locale("en");
        }
        await solve(n, round);
      }
      await visible(page.getByRole("heading", { name: "Mission complete!", exact: true }));
      await tap(".eg-back");
      await textIs("#english-game-" + id, "✓ Completed");
      console.log("Passed grade", n, "at", width);
    }
    await mandarin();
    await page.reload();
    await english();
    await games();
    const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
    assert.equal(saved.skor, 13);
    assert.equal(saved.englishMedia.video101, 1);
    assert.equal(saved.englishMedia.stories0, 1);
    assert.equal(saved.mandarin.video0, 1);
    for (const id of firstGames) assert.equal(saved.englishMedia["game" + id], 1);
    for (const id of firstMandarinGames) {
      assert.equal(saved.mandarin["game" + id], 1);
      assert.equal(saved.englishMedia["game" + id], undefined);
    }
    for (const id of firstGames) assert.equal(saved.mandarin["game" + id], undefined);
    assert.equal(routes.size, 0, "Guest play unexpectedly contacted the account API");
  } finally {
    await context.close();
    assert.deepEqual(errors, [], "Uncaught browser errors");
  }
}

let server, browser;
try {
  if (!process.env.BASE_URL) {
    const { preview } = await import("vite");
    server = await preview({ configFile: false, preview: { host: "127.0.0.1", port: 0 }, build: { outDir: "dist" } });
  }
  const base = new URL(process.env.BASE_URL || ("http://127.0.0.1:" + server.httpServer.address().port));
  browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" }),
    headless: true, args: ["--mute-audio"] });
  for (const account of [false, true]) {
    for (const width of [390, 1280]) await runViewport(browser, base, width, account);
  }
  console.log("English and Mandarin games passed in both viewports, signed in and guest.");
} finally {
  await browser?.close();
  if (server) await new Promise(resolve => server.httpServer.close(resolve));
}
