// Run against a production build. Set BASE_URL for an existing preview.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { preview } from "vite";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || "playwright-core");
async function run(browser, base, width) {
  const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.clock.install();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await context.addInitScript(() => {
    localStorage.setItem("kms-sesi", JSON.stringify({
      id: "read-along-fixture", username: "fixture", nama: "Fixture", kelas: 4,
      token: "test", refresh: "test", kedaluwarsa: Date.now() + 3600000,
    }));
    const voices = [
      { lang: "en-US", name: "English default", default: true },
      { lang: "en-US", name: "Fixture Natural English" },
      { lang: "zh-TW", name: "Fixture Chinese" },
    ];
    window.utterances = [];
    // Observe real playback positions without replacing the audio decoder.
    const originalPlay = HTMLMediaElement.prototype.play;
    window.recordedCues = [];
    HTMLMediaElement.prototype.play = function() {
      if (this.src.startsWith("blob:")) {
        window.storyPlayer = this;
        window.recordedCues.push(this.currentTime);
      }
      return originalPlay.call(this);
    };
    Object.defineProperty(window, "SpeechSynthesisUtterance", { value: class {
      constructor(text) { this.text = text; }
    } });
    Object.defineProperty(window, "speechSynthesis", { value: Object.assign(new EventTarget(), {
      getVoices: () => voices,
      cancel() {},
      speak(utterance) { window.utterances.push(utterance); utterance.onstart?.(); },
    }) });
    Object.defineProperty(navigator.mediaDevices, "getUserMedia", { value: () => new Promise(() => {}) });
  });
  await context.route("**/*", route => {
    const url = new URL(route.request().url());
    if (/^\/(?:auth|rest)\/v1\//.test(url.pathname)) {
      const headers = { "access-control-allow-origin": base.origin, "access-control-allow-methods": "GET, POST, OPTIONS",
        "access-control-allow-headers": route.request().headers()["access-control-request-headers"] || "*" };
      return route.fulfill({ status: 200, headers, json: url.pathname.endsWith("is_guru") ? false : [] });
    }
    if (url.origin !== base.origin) return route.abort();
    // Force a single MP3 to fail. Other books must still prefer their recordings.
    if (url.pathname.endsWith("/sounds/stories/stage.mp3")) return route.abort("failed");
    return route.continue();
  });
  const tap = locator => locator.click();
  const play = page.locator(".reader .story-play");
  const waitForPlay = text => play.filter({hasText:text}).waitFor();
  const waitForLine = async pattern => page.waitForFunction(source =>
    new RegExp(source).test(window.utterances.at(-1)?.text || ""), pattern);
  const lastEnds = () => page.evaluate(() => window.utterances.at(-1).onend?.());
  const waitForPage = number => page.locator(".reader .page-text > small").filter({hasText:number + "/6"}).waitFor();
  const choose = name => page.getByRole("button", { name, exact: true });
  try {
    await page.goto(new URL("/en/", base).href);
    await tap(page.locator(".map-toolbar").getByRole("button", { name: "English", exact: true }));
    await tap(page.locator(".english-tabs").getByRole("button", { name: "Stories", exact: true }));
    await tap(page.locator("#story-stage"));
    await waitForLine("^Dino knew every word");
    await waitForPlay(/device voice/i);
    assert.match(await page.evaluate(() => window.utterances.at(-1).voice?.name), /Natural/);
    const initial = await page.evaluate(() => window.utterances.length);
    await tap(play);
    await waitForPlay(/pause/i);
    assert.equal(await page.evaluate(() => window.utterances.length), initial, "Play should continue the current line");
    await page.evaluate(() => {
      const last = window.utterances.at(-1);
      window.staleEnd = last.onend;
      last.onboundary({ name: "word", charIndex: last.text.indexOf("every") });
    });
    await tap(play);
    await waitForPlay(/resume/i);
    // Freeze time while the reader is paused and has no pending speech deadline.
    // A busy CI runner can then exercise the inter-page beat at its own pace.
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 60_000));
    await page.evaluate(() => window.staleEnd());
    await page.clock.runFor(600);
    await waitForPage(1);
    await play.dispatchEvent("click");
    await waitForLine("^every word");
    await lastEnds();
    await waitForPage(2);
    // Page two is visible before its voice begins; pausing during the beat cancels that line.
    await play.dispatchEvent("click");
    await waitForPlay(/resume/i);
    await page.clock.runFor(650);
    assert.match(await page.evaluate(() => window.utterances.at(-1).text), /^every word/);
    await page.clock.resume();
    await tap(play);
    await waitForLine("^He sang it to Mum");
    await lastEnds();
    await waitForLine("^On stage,");
    // A lookup interrupts continuous reading. The glossary can replay independently.
    await tap(page.locator(".reader .lookup-word").first());
    await page.locator(".word-gloss").waitFor();
    await waitForPlay(/resume/i);
    await tap(page.locator(".word-gloss .gloss-head button"));
    await tap(play);
    await tap(page.locator(".reader .page-nav .primary"));
    await waitForLine("^Then he saw");
    await lastEnds();
    await waitForPlay(/device voice/i);
    await page.clock.runFor(650);
    await waitForPage(4);
    // Continuous reading stays stopped when the learner asks for the microphone.
    await tap(play);
    await tap(page.locator(".reader button.record"));
    await page.locator(".reader .story-play:disabled").waitFor();
    await tap(choose("Cancel"));
    await waitForPlay(/device voice/i);
    await tap(play);
    await page.evaluate(() => window.utterances.at(-1).onerror({error:"synthesis-failed"}));
    await page.getByRole("status").filter({hasText:"device voice couldn't play"}).waitFor();
    await tap(page.locator(".reader").getByRole("button", {name:"Try again", exact:true}));
    await waitForPlay(/pause/i);
    await lastEnds();
    await waitForLine("^He took a deep breath");
    await lastEnds();
    await waitForLine("^He sang the whole");
    await lastEnds();
    await page.locator(".reader h2").filter({hasText: "What went wrong"}).waitFor();
    await play.waitFor({state:"detached"});
    await tap(page.locator(".library-heading button.soft"));
    // A book with a healthy recording must still use the recorded-player controls.
    const beforeRecording = await page.evaluate(() => window.utterances.length);
    await tap(page.locator("#story-0"));
    await waitForPlay(/Listen to story/i);
    await page.clock.runFor(350);
    assert.equal(await page.evaluate(() => window.utterances.length), beforeRecording);
    // An expanded six-page book keeps its four original MP3 cues. The device
    // narrates only the two new close-ups. Playback must stop at the quiz.
    await tap(page.locator(".library-heading button.soft"));
    await tap(page.locator("#story-sneeze"));
    await waitForPlay(/Listen to story/i);
    await tap(play);
    await waitForPlay(/Pause story/i);
    await waitForPage(2);
    await waitForLine("^Pip stopped by a flower");
    assert(await page.evaluate(() => window.storyPlayer.paused));
    await lastEnds();
    await waitForPage(3);
    await page.waitForFunction(() => Math.abs(window.recordedCues.at(-1) - 2.9) < .05);
    await waitForPage(4);
    await waitForPage(5);
    await waitForLine("^One bubble went up");
    assert(await page.evaluate(() => window.storyPlayer.paused));
    await lastEnds();
    await waitForPage(6);
    await page.waitForFunction(() => Math.abs(window.recordedCues.at(-1) - 10.14) < .05);
    await page.locator(".reader h2").filter({hasText: "What tickled"}).waitFor();
    assert.equal(await page.evaluate(() => window.utterances.length), beforeRecording + 2);
    // The Mandarin reader uses its own target voice while the controls follow the interface language.
    await tap(page.locator(".map-toolbar").getByRole("button", {name:"Chinese",exact:true}));
    await tap(page.locator(".chinese-tools").getByRole("button", {name:"Stories",exact:true}));
    await tap(page.locator(".shelf .cover").first());
    await page.waitForFunction(() => window.utterances.at(-1)?.lang === "zh-TW");
    for (const [lang, label] of [["id", "Bacakan cerita dengan suara perangkat"], ["zh-Hant", "用裝置語音朗讀故事"]]) {
      await tap(page.locator('.language-picker button[lang="' + lang + '"]:visible').first());
      await waitForPlay(label);
    }
    await tap(page.locator('.language-picker button[lang="en"]:visible').first());
    // A failure on auto-read must be visible. Repeated failures leave a usable silent path.
    const fail = () => page.evaluate(() => window.utterances.at(-1).onerror({error:"synthesis-failed"}));
    const count = () => page.evaluate(() => window.utterances.length);
    const beforeRetry = await count();
    await fail();
    await tap(page.locator(".reader").getByRole("button", {name:"Try again", exact:true}));
    await page.waitForFunction(n => window.utterances.length > n, beforeRetry);
    await fail();
    await tap(choose("Read on my own"));
    const quiet = await count();
    await tap(page.locator(".reader .page-nav .primary"));
    await waitForPage(2);
    await page.clock.runFor(450);
    assert.equal(await count(), quiet, "No device autoplay while reading independently");
    await tap(choose("Enable narration"));
    await page.waitForFunction(n => window.utterances.length > n && window.utterances.at(-1).lang === "zh-TW", quiet);
    assert.deepEqual(errors, []);
  } finally { await context.close(); }
}

let server, browser;
try {
  if (!process.env.BASE_URL) server = await preview({configFile:false, preview:{host:"127.0.0.1",port:0}, build:{outDir:process.env.BUILD_DIR || "dist"}});
  const base = new URL(process.env.BASE_URL || "http://127.0.0.1:" + server.httpServer.address().port);
  browser = await chromium.launch({ ...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:"chrome"}), args:["--mute-audio"] });
  for (const width of [390, 1280]) await run(browser, base, width);
  console.log("Read-along controls, MP3/device transitions, retries and recording preference passed at 390px and 1280px.");
} finally {
  await browser?.close();
  if (server) await new Promise(resolve => server.httpServer.close(resolve));
}
