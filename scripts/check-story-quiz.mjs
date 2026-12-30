// Run after a production build, or set BASE_URL for an existing preview.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { preview } from "vite";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || "playwright-core");

async function run(browser, base, width) {
  const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  page.setDefaultTimeout(9000);
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await context.addInitScript(() => {
    localStorage.setItem("kms-coba", "1");
    Object.defineProperty(window, "speechSynthesis", {value:undefined});
    Object.defineProperty(window, "SpeechSynthesisUtterance", {value:undefined});
  });
  await context.route("**/*", route => new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
  const reader = page.locator(".reader");
  const next = reader.locator(".page-nav .primary");
  const button = (parent, name) => parent.getByRole("button", {name, exact:true});
  const choices = reader.locator(".story-choices");
  const checkFit = async () => assert(await reader.evaluate(el => el.scrollWidth <= el.clientWidth + 2 && document.documentElement.scrollWidth <= innerWidth + 2), "Overflow at " + width);
  const advance = async pages => {
    for (let index=1; index<=pages; index++) {
      await reader.locator(".page-text > small").filter({hasText:index+"/"+pages}).waitFor();
      await checkFit();
      await next.click();
    }
  };
  const answer = async (value, evidence, why) => {
    assert.equal(await next.isEnabled(), false);
    await button(choices, value).click();
    await reader.locator(".story-evidence.solved").filter({hasText:evidence}).waitFor();
    if (why) await reader.locator(".story-evidence.solved p").filter({hasText:why}).waitFor();
    await checkFit();
    assert(await next.isEnabled());
    await next.click();
  };
  const openLibrary = async (subject, selector) => {
    await button(page.locator(".map-toolbar"), subject).click();
    await button(page.locator(selector), "Stories").click();
    await page.locator(".shelf").waitFor();
  };
  try {
    await page.goto(new URL("/en/", base).href);
    await openLibrary("English", ".english-tabs");
    await page.locator(".series-filter").click();
    assert.equal(await page.locator(".shelf .cover.locked").count(), 3);
    await button(page.locator(".movie-filters"), "All").click();
    await page.locator("#story-0").click();
    await reader.locator(".story-play").filter({hasText:"Listen to story"}).waitFor();
    await advance(7);
    assert.equal(await choices.locator("button").count(), 3);
    assert.equal(await choices.locator("svg use").count(), 3);
    assert.equal(await reader.locator(".story-evidence").count(), 0);
    await button(choices, "Red").click();
    await reader.locator(".story-evidence").filter({hasText:"Why is your fish blue?"}).waitFor();
    assert.equal(await reader.locator(".story-path .evidence").textContent(), "3");
    assert.equal(await reader.locator(".story-evidence.solved").count(), 0);
    await answer("Blue", "Page 3");
    await reader.locator(".story-clue").click();
    await answer("A sheet of paper", "Page 6");
    await reader.locator(".story-skill").filter({hasText:"Put events in order"}).waitFor();
    await answer("Opened the fish’s mouth", "Page 4");
    await reader.locator(".story-skill").filter({hasText:"Connect the clues"}).waitFor();
    await answer("It gives a fish a day off", "Page 7", "person on holiday");
    await reader.getByText("2/4 answered without clues").waitFor();
    await next.click();
    await reader.locator(".page-text > small").filter({hasText:"1/7"}).waitFor();

    await openLibrary("Chinese", ".chinese-tools");
    await page.locator(".series-filter").click();
    assert.equal(await page.locator(".shelf .cover").count(), 3);
    assert.equal(await page.locator(".shelf .cover.locked").count(), 0);
    await page.locator("#story-blue-umbrella").click();
    await reader.getByText(/Narration is unavailable/).waitFor();
    await reader.locator("h2 ruby rt").first().waitFor();
    await reader.locator(".reading-switch").click();
    assert.equal(await reader.locator("h2 ruby rt").count(), 0);
    await next.click();
    await reader.locator(".story-detail svg use").waitFor({ state:"attached" });
    await reader.locator(".page-nav .soft").click();
    await advance(6);
    await answer("桌子下面", "Page 3");
    await answer("彩虹", "Page 6");
    await answer("請小貓一起撐傘", "Page 4");
    await answer("她想讓小貓全身都乾乾的", "Page 5", "little tail");
    await reader.getByText("4/4 answered without clues").waitFor();
    await reader.locator(".story-next").click();
    await reader.locator(".page-text > small").filter({hasText:"Who Is Taller? · 1/6"}).waitFor();
    await reader.locator(".series-index").filter({hasText:"2/3"}).waitFor();
    assert.equal(await reader.locator(".reading-switch").getAttribute("aria-pressed"), "false");
    assert.equal(await page.evaluate(() => localStorage.getItem("oe-reading-shown")), "no");
    await checkFit();
    assert.deepEqual(errors, []);
  } finally { await context.close(); }
}

let server, browser;
try {
  if (!process.env.BASE_URL) server = await preview({configFile:false, preview:{host:"127.0.0.1",port:0}, build:{outDir:process.env.BUILD_DIR || "dist"}});
  const base = new URL(process.env.BASE_URL || "http://127.0.0.1:" + server.httpServer.address().port);
  browser = await chromium.launch({ ...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:"chrome"}), args:["--mute-audio"] });
  for (const width of [390, 1280]) await run(browser, base, width);
  console.log("English and Mandarin quiz evidence, retries, clue scoring, trial access and series navigation passed at 390px and 1280px.");
} finally {
  await browser?.close();
  if (server) await new Promise(resolve => server.httpServer.close(resolve));
}
