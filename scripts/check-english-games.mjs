// Run after npm run build. Set BASE_URL for an existing preview, PLAYWRIGHT_PATH for
// a separate playwright-core install, or CHROME_PATH to choose a Chromium executable.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { checkMandarinGames, firstMandarinGames } from "./check-mandarin-games.mjs";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || "playwright-core");
const firstGames = [101, 102, 103, 106, 124, 123];
const counts = [5, 5, 5, 4, 4, 4];
const tabs = {
  en: ["Map", "Games", "Stories"],
  id: ["Peta", "Permainan", "Cerita"],
  "zh-Hant": ["地圖", "遊戲", "故事"],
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
  // The Continue button loads above the toolbar and moves it, so wait for it before the first tap.
  const settled = () => visible(page.locator(".continue-lesson"));
  const games = async () => {
    await choose(".english-tabs", "Games");
    await visible(page.locator(".ruang-main").getByRole("heading", { name: "English games", exact: true }));
    await visible(page.locator(".ruang-main .kartu-game").first());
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
        ...(account && {permainan:{"english:125-1":{main:1,bintang:3,terbaik:3}}}),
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
    // Grades 1 to 3 move on by themselves after each round.
    if (grade <= 3) {
      await visible(page.locator(".ej-dots i.current").nth(0));
      const prompt = await page.locator(".ej-taskline h3").innerText();
      if (grade === 1) {
        const word = /Catch (.+)!/.exec(prompt)[1];
        if (round === 0) {
          await activate(page.locator('.ej-finds button:not([aria-label="' + word + '"])').first());
          await visible(page.locator(".ej-bubble[data-ada]"));
          assert.equal(await page.locator(".ej-dots .done").count(), 0);
        }
        await activate(page.locator('.ej-finds button[aria-label="' + word + '"]').first());
      } else if (grade === 2) {
        const racers = await page.locator(".ej-jalur button").evaluateAll(list => list.map(b => b.getAttribute("aria-label")));
        const place = /finished (\w+)/.exec(prompt)?.[1];
        if (place) await activate(page.locator(".ej-jalur button").nth(racers.findIndex(x => x.endsWith(" " + (["first", "second", "third"].indexOf(place) + 1)))));
        else {
          const racer = racers.find(x => x.toLowerCase().startsWith(/the (.+) finish/.exec(prompt)[1]));
          await activate(page.locator(".ej-tempat button").nth(Number(racer.split(" ").pop()) - 1));
        }
      } else {
        const route = await page.locator(".ej-signs li").evaluateAll(list => list.map(x => x.getAttribute("aria-label").split(". ")[1]));
        for (const word of route) await choose(".ej-words", word);
      }
      await page.waitForFunction(n => document.querySelector(".hasil-game") || document.querySelector(".ej-dots i:nth-child(" + n + ")")?.className === "current", round + 2);
      return;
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
    await tap(".senior-success button");
  }

  try {
    await page.goto(new URL(account ? "en/" : "en/?start=trial", base).href);
    await settled();
    await english();
    await games();
    await validateLayout();
    await textIs("#english-game-101", "Watched before");
    assert.match(await page.locator(".eg-count").innerText(), /^★ 0\/45/);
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
          await visible(page.locator(".eg-level"));
          await tap(".eg-go");
          await visible(page.locator(index < 3 ? ".english-junior" : ".senior-game"));
          await validateLayout();
          await tap(".english-dialog .bibi-close");
        }
      }
      await activate(game(125)); await activate(page.locator(".eg-level button").nth(1));
      for(const [a,b,result] of [
        ["The front wheel kept the same air pressure all week.","The spare wheel also kept the same air pressure all week.","The rear wheel has the leak."],
        ["The long bolt is in the heaviest box.","The green box is heavier than all the others.","It is in the green box."],
        ["Fox tests the original bulb in a working lamp. It lights up.","Fox tests the original switch in a working lamp. It turns the light on and off.","The battery cannot power the lamp."],
      ]){
        await choose(".senior-notes",a); await choose(".senior-notes",b);
        await tap(".senior-actions .senior-primary");
        if(result==="The battery cannot power the lamp."){
          await choose(".senior-conclusions","The switch has failed.");
          await visible(page.locator(".senior-hint[role=status]").getByText(b,{exact:true}));
          assert.equal(await page.locator(".senior-success").count(),0);
        }
        await choose(".senior-conclusions",result); await tap(".senior-success button");
      }
      await visible(page.getByRole("heading",{name:"Level 2 complete!"}));
      await tap(".english-dialog .bibi-close");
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
      // Guests see level 1 of every game; the later levels ask for a subscription.
      await activate(page.locator(".eg-card").nth(1));
      await activate(page.locator(".eg-level button").nth(1));
      await visible(page.getByRole("dialog").getByRole("heading", { name: "Packages and prices · Grade " + n }));
      await page.keyboard.press("Escape");
      await activate(game(id));
      await tap(".eg-go");
      await validateLayout();
      for (let round = 0; round < [6, 6, 4, 3, 3, 3][index]; round++) {
        await solve(n, round);
      }
      await visible(page.getByRole("heading", { name: "Level 1 complete!", exact: true }));
      await tap(".english-dialog .bibi-close");
      await visible(game(id).locator(".eg-play", { hasText: "Level 2" }));
      console.log("Passed grade", n, "at", width);
    }
    await mandarin();
    await page.reload();
    await settled();
    await english();
    await games();
    const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
    assert.ok(saved.skor > 13 && saved.totalDijawab === 25, "Game answers count: " + saved.totalDijawab);
    assert.ok(saved.jalur.madu > 0 && saved.permainan["english:101-1"].main === 1);
    assert.ok(!saved.misi?.selesai?.length, "A game never ticks the story mission");
    assert.equal(saved.englishMedia.video101, 1);
    assert.equal(saved.englishMedia.stories0, 1);
    assert.equal(saved.mandarin.video0, 1);
    assert.deepEqual(saved.mandarinSentenceSessions.game7.last,["transferred","assisted","independent"]);
    assert.equal(saved.mandarinSentenceSessions.game7.plays,1,"Playing only part of a replay does not count as a completion");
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
    await Promise.all([390,1280].map(width => runViewport(browser, base, width, account)));
  }
  console.log("English and Mandarin games passed in both viewports, signed in and guest.");
} finally {
  await browser?.close();
  if (server) await new Promise(resolve => server.httpServer.close(resolve));
}
