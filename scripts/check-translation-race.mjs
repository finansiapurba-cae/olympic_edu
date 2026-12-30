// Run after npm run build. Isolated guest profiles, no sign-in or learner data.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { preview } from "vite";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || "playwright-core");
async function run(browser, base, width) {
  const context = await browser.newContext({viewport:{width,height:844},reducedMotion:"reduce"});
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror",e => errors.push(e.message));
  const race = page.locator(".activity[open]");
  const english = race.locator(".sentence-switch");
  const meaning = race.locator(".sentence-meaning");
  const prompt = race.locator(".bee-prompt");
  const next = race.locator(".bee-foot .bee-main");
  const fit = async () => assert(await race.evaluate(el => el.scrollWidth <= el.clientWidth+1 &&
    [...el.querySelectorAll(".bee-scroll, .bee-question, .sentence-english, .sentence-meaning, .bee-row")]
      .every(b => b.scrollWidth <= b.clientWidth + 1)), "Overflow at "+width);
  const openRace = async () => {
    await page.locator(".map-toolbar").getByRole("button",{name:"Chinese",exact:true}).click();
    await page.locator(".race-bibi").first().click();
    await race.getByRole("button",{name:"Start race",exact:true}).click();
    await prompt.waitFor();
  };
  try {
    await page.goto(new URL("/en/",base).href,{waitUntil:"domcontentloaded"});
    await page.locator(".parent-actions .trial").click();
    await openRace();
    let checked = 0;
    for (let n=1;n<=5;n++) {
      await race.locator(".bee-row strong").filter({hasText:"Question "+n+" / 5"}).waitFor();
      const gap = (await prompt.textContent()).includes("＿");
      const scores = await race.locator(".bee-lane b").allTextContents();
      if (gap) {
        assert.equal(await english.getAttribute("aria-pressed"),checked?"true":"false");
        if (!checked) {
          assert.equal(await meaning.textContent(),"");
          await english.focus();
          await page.keyboard.press("Space");
        }
        await meaning.locator(".sentence-blank").waitFor({state:"attached"});
        assert.equal(await meaning.locator("mark").count(),0);
        await fit();
        assert.deepEqual(await race.locator(".bee-lane b").allTextContents(),scores);
        checked++;
      } else assert.equal(await english.count(),0);
      await race.locator(".bee-answers button").first().click();
      await next.waitFor();
      if(!checked) {
        assert.equal(await english.count(),1);
        await english.click();
      }
      await meaning.locator("mark").waitFor();
      const translation = await meaning.textContent();
      assert(translation.length>4 && !/[{}＿]/.test(translation));
      const pinyin = race.locator(".reading-tools .reading-switch");
      const before = await pinyin.getAttribute("aria-pressed");
      await english.click();
      assert.equal(await meaning.textContent(),"");
      assert.equal(await pinyin.getAttribute("aria-pressed"),before);
      await pinyin.click();
      assert.equal(await english.getAttribute("aria-pressed"),"false");
      await english.click();
      await race.locator(".reading-tools select").selectOption("zhuyin");
      assert.equal(await meaning.textContent(),translation);
      await fit();
      if (!checked) await english.click();
      await next.click();
    }
    assert(checked,"Race should include a missing-word question");
    const review = race.locator(".race-lobby details").first();
    await review.locator("summary").click();
    await review.locator(".sentence-meaning mark").waitFor();
    await page.reload({waitUntil:"domcontentloaded"});
    await openRace();
    await race.locator(".bee-answers button").first().click();
    await meaning.locator("mark").waitFor();
    assert.equal(await english.getAttribute("aria-pressed"),"true");
    assert.equal(await race.locator(".reading-tools select").inputValue(),"zhuyin");
    await english.click();
    assert.deepEqual(errors,[]);
    console.log("Five rounds, hidden answers, independent English and readings, review and reload passed at "+width);
  } catch(e) {
    console.error((await page.locator("body").innerText()).slice(-650),errors);
    throw e;
  } finally { await context.close(); }
}

let server,browser;
try {
  if (!process.env.BASE_URL) server = await preview({configFile:false,preview:{host:"127.0.0.1",port:0},build:{outDir:"dist"}});
  const base = process.env.BASE_URL || "http://127.0.0.1:"+server.httpServer.address().port;
  browser = await chromium.launch({...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH}:{channel:"chrome"}),args:["--mute-audio"]});
  for (const width of [360,1280]) await run(browser,base,width);
} finally {
  await browser?.close();
  if (server) await new Promise(resolve=>server.httpServer.close(resolve));
}
