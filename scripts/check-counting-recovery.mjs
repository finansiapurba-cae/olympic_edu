import assert from "node:assert/strict";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || "playwright-core");

function installBadgeFixture() {
  if (window.top !== window) return;
  document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("nl-badge-frame")) return;
    const badge = document.createElement("iframe");
    badge.id = "nl-badge-frame";
    badge.title = "Hosting badge";
    badge.srcdoc = '<body style="margin:0;background:#153c48;color:white">Hosting badge</body>';
    badge.style.cssText = "position:fixed;right:0;bottom:0;width:240px;height:72px;border:0;z-index:2147483647";
    document.body.append(badge);
  }, { once: true });
}

async function checkBadgeClearance(button) {
  const hit = await button.evaluate(control => {
    const badge = document.getElementById("nl-badge-frame");
    const b = badge.getBoundingClientRect();
    const c = control.getBoundingClientRect();
    const centerHit = rect => document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    return { badgeVisible: centerHit(b) === badge, clear: c.top >= 0 && c.bottom <= b.top, clickable: control.contains(centerHit(c)) };
  });
  assert.deepEqual(hit, { badgeVisible: true, clear: true, clickable: true }, await button.innerText());
}

let browser, server;
try {
  if (!process.env.BASE_URL) {
    const { preview } = await import("vite");
    server = await preview({configFile:false, preview:{host:"127.0.0.1", port:0}, build:{outDir:process.env.BUILD_DIR || "dist"}});
  }
  const base = new URL(process.env.BASE_URL || "http://127.0.0.1:" + server.httpServer.address().port);
  browser = await chromium.launch({
    ...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:"chrome"}),
    args:["--mute-audio"],
  });
  const local = ["localhost","127.0.0.1","[::1]"].includes(base.hostname);
  const cases = [["/en/",375,true],["/",1100,false],["/zh-hant/",390,true]];
  if (local) cases.push(["/en/",768,false]);
  for (const [path, width, worked] of cases) {
    const context = await browser.newContext({viewport:{width,height:840}, reducedMotion:"reduce"});
    try {
      const badgeFixture = local && (width === 375 || width === 768);
      if (badgeFixture) await context.addInitScript(installBadgeFixture);
      const page = await context.newPage();
      page.setDefaultTimeout(22000);
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await context.route("**/*", r => new URL(r.request().url()).origin === base.origin ? r.continue() : r.abort());
      await page.goto(new URL(path + "?start=trial&grade=1&subject=mtk", base).href);
      const tutor = page.locator(".count-coach");
      await page.locator(".lesson .oe-object").first().waitFor();
      const total = await page.locator(".lesson .oe-object").count();
      const options = page.locator(".lesson [role=radio]");
      const wrong = (await options.allTextContents()).findIndex(s => Number(s.trim()) !== total);
      assert.ok(wrong >= 0);
      await options.nth(wrong).click();
      const primary = page.locator(".lesson .sticky button").last();
      if (badgeFixture) await checkBadgeClearance(primary);
      await primary.click();
      await page.locator('[data-count-phase="hint"]').waitFor();
      const read = () => page.evaluate(() => JSON.parse(localStorage.getItem("kms-progres-v1:coba")));
      const first = await read();
      const draft = Object.values(first.lessonDrafts).find(d => d.countCoach);
      assert.equal(draft.first.length, 1);
      assert.equal(draft.first[0].correct,false);
      assert.equal(first.totalBenar,0);
      const week = () => page.evaluate(() => JSON.parse(localStorage.getItem("oe-local-week-v1:coba")));
      assert.equal((await week()).answers[draft.countCoach.id], false);
      const marks = tutor.locator(".count-grid button");
      await marks.first().click();
      await page.reload();
      await page.locator(".continue-lesson").click();
      assert.equal(await marks.first().getAttribute("aria-pressed"), "true");
      if (worked) {
        if (badgeFixture) {
          await page.setViewportSize({width,height:400});
          const scroll = await page.evaluate(() => {
            window.scrollTo({top:document.scrollingElement.scrollHeight,behavior:"instant"});
            return window.scrollY;
          });
          assert.ok(scroll > 0, "The short coach screen should require scrolling");
          await checkBadgeClearance(tutor.locator(".count-action"));
        }
        await tutor.locator(".count-action").click();
        await page.locator('[data-count-phase="model"]').waitFor();
        assert.equal(await tutor.locator(".count-object b").count(),total);
        await tutor.locator(".count-action").click();
      } else {
        await tutor.getByRole("button",{name:String(total),exact:true}).click();
      }
      await page.locator('[data-count-phase="fresh"]').waitFor();
      const fresh = await tutor.locator(".count-object").count();
      assert.notEqual(fresh,total);
      assert.equal(await tutor.locator(".count-object b").count(),0);
      await tutor.getByRole("button",{name:String(fresh),exact:true}).click();
      await page.locator('[data-count-phase="solved"]').waitFor();
      assert.equal((await read()).diperbaiki,1);
      assert.deepEqual((await week()).answers, {[draft.countCoach.id]:true});
      if (badgeFixture) await page.setViewportSize({width,height:840});
      await page.reload(); await page.locator(".continue-lesson").click();
      await page.locator('[data-count-phase="solved"]').waitFor();
      await tutor.locator(".count-action").click();
      await page.locator(".lesson [data-question-visual]").waitFor();
      const end = await read();
      assert.equal(end.totalDijawab,1);
      assert.equal(end.totalBenar,0);
      assert.equal(end.diperbaiki,1);
      assert.deepEqual((await week()).answers, {[draft.countCoach.id]:true});
      assert.deepEqual((await week()).misses, {});
      assert.equal(end.jalur?.hati ?? 5, first.jalur?.hati ?? 5);
      assert.equal(end.jalur?.madu ?? 0, first.jalur?.madu ?? 0);
      if (badgeFixture) {
        const answer = String(await page.locator(".lesson .oe-object").count());
        await page.getByRole("radio", {name:answer,exact:true}).click();
        await checkBadgeClearance(primary);
        await primary.click();
        const next = page.locator(".lesson .sticky").getByRole("button", {name:"CONTINUE",exact:true});
        await checkBadgeClearance(next);
        await next.click();
        await page.getByText("3/" + draft.ids.length, {exact:true}).waitFor();
      }
      assert.deepEqual(errors,[]);
    } finally { await context.close(); }
  }
  console.log("Grade 1 counting hint, worked example, independent retry and saved first-attempt results passed in three languages.");
} finally {
  await browser?.close();
  if (server) await new Promise(resolve => server.httpServer.close(resolve));
}
